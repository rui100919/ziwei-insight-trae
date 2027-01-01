import { valid } from '@/lib/entry-events';
const seen = new Map<string, number>();
export async function POST(req: Request) {
  const reject = (status: number) => new Response(null, { status });
  if (
    req.headers.get('origin') !== 'https://ziwei-insight.com' ||
    req.headers.get('sec-fetch-site') !== 'same-origin' ||
    new URL(req.url).search
  )
    return reject(403);
  const size = Number(req.headers.get('content-length'));
  if (
    !(size > 0 && size <= 256) ||
    req.headers.get('content-type') !== 'application/json'
  )
    return reject(400);
  const a: unknown = await req.json().catch(() => null);
  if (!valid(a)) return reject(400);
  const [entry, event, id, mode, source, medium, campaign] = a;
  const test =
    process.env.NODE_ENV !== 'production' ||
    !['https://ziwei-insight.com', 'https://ziwei-insight.com/'].includes(
      process.env.NEXT_PUBLIC_SITE_URL || '',
    ) ||
    mode === 'test' ||
    process.env.RAILWAY_ENVIRONMENT_NAME !== 'production';
  const key = [test, entry, event, id].join(':');
  const now = Date.now();
  for (const [k, end] of seen) {
    if (end > now) break;
    seen.delete(k);
  }
  if (seen.has(key)) return reject(204);
  if (seen.size >= 10000) return reject(429);
  seen.set(key, now + 1800000);
  console.info(
    JSON.stringify({
      category: test ? 'entry_test' : 'entry_live',
      date: new Date().toISOString().slice(0, 10),
      entry,
      event,
      source,
      medium,
      campaign,
    }),
  );
  return reject(204);
}
