import test from 'node:test';
import assert from 'node:assert/strict';
import { valid } from '../lib/entry-events';
import { POST } from '../app/api/entry/route';
import { synastryLocale } from '../lib/synastry/seo';
test('entry event schema rejects PII, mismatched result and purchase', async () => {
  const a = [
    'pair',
    'synastry_completed',
    'a'.repeat(32),
    'test',
    'instagram',
    'social',
    'pair14',
  ];
  assert.ok(valid(a));
  for (const bad of [
    [...a, 'extra'],
    ['chart', ...a.slice(1)],
    a.map((x) => (x === 'instagram' ? 'name@example.com' : x)),
    a.map((x) => (x === 'synastry_completed' ? 'purchase_success' : x)),
  ])
    assert.ok(!valid(bad));
  const body = JSON.stringify(a);
  const send = (site: string) =>
    POST(
      new Request('https://ziwei-insight.com/api/entry', {
        method: 'POST',
        headers: {
          origin: 'https://ziwei-insight.com',
          'content-type': 'application/json',
          'sec-fetch-site': site,
          'content-length': String(body.length),
        },
        body,
      }),
    );
  assert.equal((await send('cross-site')).status, 403);
  assert.equal((await send('same-origin')).status, 204);
  assert.equal((await send('same-origin')).status, 204);
  assert.ok(
    synastryLocale('/synastry', 'en').languages['zh-Hant'].endsWith(
      '/zh-hant/synastry',
    ),
  );
});
