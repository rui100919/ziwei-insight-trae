import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { chartMetricsEnabled, scheduleChartMetric, type ChartMetricKind } from '../lib/chart-daily-metrics';
import type { Lang } from '../lib/i18n';

const PROD = {
  NODE_ENV: 'production', RAILWAY_ENVIRONMENT_NAME: 'production',
  NEXT_PUBLIC_SITE_URL: 'https://ziwei-insight.com', ZIWEI_INTERNAL_CHART_METRICS: '1',
};

test('production gate is fail closed for previews, localhost, missing flag and wrong domain', () => {
  assert.equal(chartMetricsEnabled(PROD), true);
  assert.equal(chartMetricsEnabled({ ...PROD, NEXT_PUBLIC_SITE_URL: 'https://ziwei-insight.com/' }), true);
  for (const env of [
    {}, { ...PROD, NODE_ENV: 'development' }, { ...PROD, RAILWAY_ENVIRONMENT_NAME: 'preview' },
    { ...PROD, RAILWAY_ENVIRONMENT_NAME: undefined }, { ...PROD, ZIWEI_INTERNAL_CHART_METRICS: undefined },
    { ...PROD, NEXT_PUBLIC_SITE_URL: 'https://ziwei-insight.com.evil.test' },
    { ...PROD, NEXT_PUBLIC_SITE_URL: 'https://localhost:3000' },
  ]) assert.equal(chartMetricsEnabled(env), false);
});

test('one scheduled write with only event/language; rejects invalid dimensions; failure is isolated', async () => {
  const tasks: (() => Promise<void>)[] = [];
  const calls: [ChartMetricKind, Lang][] = [];
  let warnings = 0;
  const deps = {
    schedule: (task: () => Promise<void>) => { tasks.push(task); },
    increment: async (kind: ChartMetricKind, language: Lang) => { calls.push([kind, language]); },
    warn: () => { warnings++; },
  };
  scheduleChartMetric('anonymous_known_completed', 'en', PROD, deps);
  scheduleChartMetric('anonymous_known_completed', 'en', { ...PROD, RAILWAY_ENVIRONMENT_NAME: 'preview' }, deps);
  scheduleChartMetric('anonymous_known_completed', 'private@email.test' as Lang, PROD, deps);
  scheduleChartMetric('bad' as ChartMetricKind, 'en', PROD, deps);
  assert.equal(tasks.length, 1);
  assert.equal(calls.length, 0); // No inline write before the response.
  await tasks[0]();
  assert.deepEqual(calls, [['anonymous_known_completed', 'en']]);

  scheduleChartMetric('unknown_candidates_served', 'ko', PROD, {
    ...deps, increment: async () => { throw new Error('fake upstream failure'); },
  });
  assert.equal(tasks.length, 2);
  await assert.doesNotReject(tasks[1]());
  assert.equal(warnings, 1);
  assert.doesNotThrow(() => scheduleChartMetric('anonymous_known_failed_after_validation', 'ja', PROD, {
    ...deps, schedule: () => { throw new Error('no Next request scope'); },
  }));
  assert.equal(warnings, 2);
});

test('SQL: service only, validated dimensions, atomic totals, no duplicate known success bucket', async () => {
  const db = new PGlite();
  try {
    await db.exec('create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;');
    const migration = readFileSync('migrations/015_chart_daily_metrics.sql', 'utf8');
    await db.exec(migration);
    await db.exec(migration); // Safe to apply again; existing rows stay.
    for (const role of ['anon', 'authenticated']) {
      await db.exec('set role ' + role);
      try {
        await assert.rejects(db.query('select * from public.chart_daily_metrics'));
        await assert.rejects(db.query("select public.record_chart_daily_metric('anonymous_known_completed','en')"));
        await assert.rejects(db.query("insert into public.chart_daily_metrics(day_utc,event,language,event_count) values ('2026-12-23','anonymous_known_valid','en',99)"));
      } finally { await db.exec('reset role'); }
    }
    await db.exec('set role service_role');
    await db.query("select public.record_chart_daily_metric('anonymous_known_completed','en')");
    await db.query("select public.record_chart_daily_metric('anonymous_known_failed_after_validation','en')");
    await Promise.all(Array.from({length: 10}, () => db.query("select public.record_chart_daily_metric('anonymous_known_completed','en')")));
    await db.query("select public.record_chart_daily_metric('unknown_candidates_served','ko')");
    await db.query("select public.record_chart_daily_metric('anonymous_known_completed','fr')");
    await assert.rejects(db.query("select public.record_chart_daily_metric('unknown_candidates_served','private@email.test')"));
    await assert.rejects(db.query("select public.record_chart_daily_metric('bad','en')"));
    await assert.rejects(db.query("select public.record_chart_daily_metric(null,'en')"));
    await assert.rejects(db.query("select public.record_chart_daily_metric('anonymous_known_completed',null)"));
    const { rows } = await db.query("select event, language, event_count::text as count from public.chart_daily_metrics where day_utc = (statement_timestamp() at time zone 'UTC')::date order by language,event");
    assert.deepEqual(rows, [
      {event:'anonymous_known_completed',language:'en',count:'11'},
      {event:'anonymous_known_valid',language:'en',count:'12'},
      {event:'anonymous_known_completed',language:'fr',count:'1'},
      {event:'anonymous_known_valid',language:'fr',count:'1'},
      {event:'unknown_candidates_served',language:'ko',count:'1'},
    ]);
    await db.exec('reset role');
    const { rows: columns } = await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='chart_daily_metrics' order by ordinal_position");
    assert.deepEqual(columns, ['day_utc','event','language','event_count'].map(column_name => ({column_name})));
  } finally { await db.close(); }
});
