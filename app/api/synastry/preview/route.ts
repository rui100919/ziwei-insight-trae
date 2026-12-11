import { NextResponse } from 'next/server';
import { buildChart, type ChartInput } from '@/lib/engine';
import { isLang, type Lang } from '@/lib/i18n';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';
import { buildPreview } from '@/lib/synastry/content';
import { scoreSynastry } from '@/lib/synastry/scoring';

export const runtime = 'nodejs';

/**
 * POST /api/synastry/preview — 免登录合盘预览。
 *
 * 只做排盘与规则计分：不写数据库、不调用模型、不返回任何付费章节。
 * 限流按 IP 计，避免被当成免费排盘接口刷。
 */
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60_000;

type BirthPayload = Partial<ChartInput>;

function isBirth(v: unknown): v is ChartInput {
  if (!v || typeof v !== 'object') return false;
  const b = v as BirthPayload;
  if (typeof b.birthDate !== 'string' || !b.birthDate) return false;
  if (typeof b.birthPlace !== 'string' || !b.birthPlace) return false;
  if (typeof b.timezone !== 'string' || !b.timezone) return false;
  if (b.gender !== 'male' && b.gender !== 'female') return false;
  if (b.timeKnown === true && (typeof b.birthTime !== 'string' || !b.birthTime)) return false;
  return true;
}

export async function POST(request: Request) {
  const rl = checkRateLimit(clientKey(request, 'synastry-preview'), RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  let body: { lang?: unknown; a?: unknown; b?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  const rawLang = body.lang;
  if (rawLang !== undefined && !isLang(rawLang)) {
    return NextResponse.json({ error: 'INVALID_LANGUAGE' }, { status: 400 });
  }
  const lang: Lang = (rawLang as Lang | undefined) ?? 'zh';

  if (!isBirth(body.a) || !isBirth(body.b)) {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  try {
    const chartA = buildChart(body.a, lang);
    const chartB = buildChart(body.b, lang);
    const scores = scoreSynastry(chartA.chart, chartB.chart);

    return NextResponse.json({
      anonymous: true,
      lang,
      ...buildPreview(scores, lang),
      // 付费内容不在此返回：五维明细、冲突场景、全部建议只在 /api/synastry/full。
      paywall: true,
      partial: chartA.timeStatus === 'unknown' || chartB.timeStatus === 'unknown',
    });
  } catch {
    return NextResponse.json({ error: 'CHART_FAILED' }, { status: 500 });
  }
}