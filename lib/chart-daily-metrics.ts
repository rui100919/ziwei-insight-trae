import { after } from 'next/server';
import { createAdmin } from '@/lib/supabase/admin';
import { isLang, type Lang } from '@/lib/i18n';

export type ChartMetricKind =
  | 'anonymous_known_completed'
  | 'anonymous_known_failed_after_validation'
  | 'unknown_candidates_served';

type MetricEnv = Readonly<{
  NODE_ENV?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  RAILWAY_ENVIRONMENT_NAME?: string;
  ZIWEI_INTERNAL_CHART_METRICS?: string;
}>;

const KINDS = new Set<string>([
  'anonymous_known_completed', 'anonymous_known_failed_after_validation', 'unknown_candidates_served',
]);

/** Explicit, fail-closed production gate. Even a local production build or a
 * preview with the real SITE_URL cannot write; enable only after migration. */
export function chartMetricsEnabled(env: MetricEnv = process.env): boolean {
  return env.NODE_ENV === 'production'
    && env.RAILWAY_ENVIRONMENT_NAME === 'production'
    && (env.NEXT_PUBLIC_SITE_URL === 'https://ziwei-insight.com'
      || env.NEXT_PUBLIC_SITE_URL === 'https://ziwei-insight.com/')
    && env.ZIWEI_INTERNAL_CHART_METRICS === '1';
}

type MetricDeps = {
  schedule: (task: () => Promise<void>) => void;
  increment: (kind: ChartMetricKind, language: Lang) => Promise<void>;
  warn: () => void;
};
const defaultDeps: MetricDeps = {
  schedule: after,
  async increment(kind, language) {
    const { error } = await createAdmin()
      .rpc('record_chart_daily_metric', { p_kind: kind, p_language: language })
      .abortSignal(AbortSignal.timeout(1000));
    if (error) throw new Error('COUNTER_WRITE_FAILED');
  },
  // Constant log only; no error bodies, payloads, identifiers or query strings.
  warn: () => console.warn('[chart-metrics] counter_write_failed'),
};

/** One scheduled, best-effort write per completed server request. No client
 * endpoint, client attributes, retries, or sensitive fields. after() prevents
 * analytics delays/failures from affecting the user-facing response. */
export function scheduleChartMetric(
  kind: ChartMetricKind,
  language: Lang,
  env: MetricEnv = process.env,
  deps: MetricDeps = defaultDeps,
): void {
  if (!chartMetricsEnabled(env) || !KINDS.has(kind) || !isLang(language)) return;
  try {
    deps.schedule(async () => {
      try {
        await deps.increment(kind, language);
      } catch {
        deps.warn();
      }
    });
  } catch {
    // E.g. outside a Next request scope. Metrics must never fail a report.
    try { deps.warn(); } catch { /* best effort */ }
  }
}
