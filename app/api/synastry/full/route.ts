import { NextResponse } from 'next/server';
import { buildChart, type ChartInput } from '@/lib/engine';
import { isLang, type Lang } from '@/lib/i18n';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';
import { createClient } from '@/lib/supabase/server';
import { buildContent } from '@/lib/synastry/content';
import { factHash } from '@/lib/synastry/fact-hash';
import { scoreSynastry } from '@/lib/synastry/scoring';

export const runtime = 'nodejs';

/**
 * POST /api/synastry/full — 付费合盘报告的唯一出口。
 *
 * 权益校验在 create_synastry_report 内部完成（未购买返回 PAYMENT_REQUIRED），
 * 因此改参数无法绕过付费；两份出生资料只用于当次排盘，库里只落结论与哈希。
 */
const RATE_LIMIT = 4;
const RATE_WINDOW_MS = 10 * 60_000;

function isBirth(v: unknown): v is ChartInput {
  if (!v || typeof v !== 'object') return false;
  const b = v as Partial<ChartInput>;
  if (typeof b.birthDate !== 'string' || !b.birthDate) return false;
  if (typeof b.birthPlace !== 'string' || !b.birthPlace) return false;
  if (typeof b.timezone !== 'string' || !b.timezone) return false;
  if (b.gender !== 'male' && b.gender !== 'female') return false;
  if (b.timeKnown === true && (typeof b.birthTime !== 'string' || !b.birthTime)) return false;
  return true;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(clientKey(request, 'synastry-full'), RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  let body: { lang?: unknown; a?: unknown; b?: unknown; pairLabel?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  if (body.lang !== undefined && !isLang(body.lang)) {
    return NextResponse.json({ error: 'INVALID_LANGUAGE' }, { status: 400 });
  }
  const lang: Lang = (body.lang as Lang | undefined) ?? 'zh';

  if (!isBirth(body.a) || !isBirth(body.b)) {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: 'NEED_LOGIN' }, { status: 401 });

  let chartA: ReturnType<typeof buildChart> | null = null;
  let chartB: ReturnType<typeof buildChart> | null = null;
  try {
    chartA = buildChart(body.a, lang);
    chartB = buildChart(body.b, lang);
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'UNKNOWN';
    return NextResponse.json({ error: 'CHART_FAILED', detail }, { status: 400 });
  }
  if (!chartA || !chartB) {
    return NextResponse.json({ error: 'CHART_FAILED' }, { status: 500 });
  }

  // 时辰未知：宫位不成立，不出合盘，也不消耗已购权益。
  if (chartA.timeStatus === 'unknown' || chartB.timeStatus === 'unknown') {
    return NextResponse.json({ error: 'TIME_UNKNOWN' }, { status: 400 });
  }

  const scores = scoreSynastry(chartA.chart, chartB.chart);
  const content = buildContent(scores, lang);
  const pairLabel =
    typeof body.pairLabel === 'string' && body.pairLabel.trim()
      ? body.pairLabel.trim().slice(0, 40)
      : null;

  const { data: reportId, error } = await supabase.rpc('create_synastry_report', {
    p_pair_label: pairLabel,
    p_language: lang,
    p_hash_a: factHash(body.a),
    p_hash_b: factHash(body.b),
    p_content: { version: 'synastry-v1', ...content },
  });

  if (error) {
    const message = error.message || '';
    if (message.includes('PAYMENT_REQUIRED')) {
      return NextResponse.json({ error: 'PAYMENT_REQUIRED' }, { status: 402 });
    }
    if (message.includes('NEED_LOGIN')) {
      return NextResponse.json({ error: 'NEED_LOGIN' }, { status: 401 });
    }
    return NextResponse.json({ error: 'SERVER_ERROR', detail: message }, { status: 500 });
  }

  return NextResponse.json({ reportId, lang, pairLabel, content });
}

/** GET /api/synastry/full?id=xxx — 回看已生成的合盘报告（仅本人，RLS 兜底）。 */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: 'NEED_LOGIN' }, { status: 401 });

  const { data: row } = await supabase
    .from('synastry_reports')
    .select('id, pair_label, language, content, created_at')
    .eq('id', id)
    .maybeSingle();

  if (!row) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  return NextResponse.json({ report: row });
}