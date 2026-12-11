import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { buildChart, type ChartInput } from '@/lib/engine';
import { isLang, type Lang } from '@/lib/i18n';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';
import { createAdmin } from '@/lib/supabase/admin';
import { factHash } from '@/lib/synastry/fact-hash';
import { buildSelfPattern } from '@/lib/synastry/self';

export const runtime = 'nodejs';

/**
 * POST /api/synastry/self — 单人「关系模式」+ 分享链接。
 *
 * 隐私：只把「对方眼中的你」这一段结论和出生资料哈希写进 synastry_shares，
 * 不存出生日期/时间/地点；对方（B）的资料永不进入本接口。
 */
const RATE_LIMIT = 5;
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
  const rl = checkRateLimit(clientKey(request, 'synastry-self'), RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  let body: { lang?: unknown; birth?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  if (body.lang !== undefined && !isLang(body.lang)) {
    return NextResponse.json({ error: 'INVALID_LANGUAGE' }, { status: 400 });
  }
  const lang: Lang = (body.lang as Lang | undefined) ?? 'zh';

  if (!isBirth(body.birth)) {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  let pattern;
  try {
    const built = buildChart(body.birth, lang);
    pattern = buildSelfPattern(built.chart, lang);
  } catch {
    return NextResponse.json({ error: 'CHART_FAILED' }, { status: 500 });
  }

  // 分享链接依赖服务端存储；未配置 service role 时仍然返回内容，只是不给链接。
  let shareUrl: string | null = null;
  try {
    const admin = createAdmin();
    const token = randomBytes(16).toString('hex');
    const { error } = await admin.from('synastry_shares').insert({
      token,
      lang,
      fact_hash: factHash(body.birth),
      payload: { partnerView: pattern.partnerView, lang },
    });
    if (error) throw error;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
    shareUrl = `${siteUrl}/s/${token}`;
  } catch {
    shareUrl = null;
  }

  return NextResponse.json({
    anonymous: true,
    lang,
    pattern,
    shareUrl,
    shareUnavailable: shareUrl === null,
  });
}