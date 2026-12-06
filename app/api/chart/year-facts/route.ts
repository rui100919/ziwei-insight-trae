import { NextResponse } from 'next/server';
import { buildChart, type ChartInput } from '@/lib/engine';
import { yearFacts } from '@/lib/ziwei/year-facts';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';
import { isLang, type Lang } from '@/lib/i18n';

export const runtime = 'nodejs';

/**
 * 出生时辰未知时，只回答「哪些信息已经能确定」。
 *
 * 不排完整盘、不写库、不消耗免费额度，也不产生任何可以付费解锁的解读——
 * 时辰未定时命宫与十二宫都不成立，给出解读只会误导。
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(clientKey(request, 'year-facts'), 15, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  try {
    const body = await request.json() as ChartInput & { lang?: Lang };
    if (!body.birthDate || !body.birthPlace || !body.timezone) {
      return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
    }
    const lang: Lang = isLang(body.lang) ? body.lang : 'zh';
    // 固定按「时辰未知」起盘：返回值只取与时辰无关的部分，出生时间本身不参与。
    const built = buildChart({
      birthDate: body.birthDate,
      birthTime: body.birthTime || '12:00',
      timeKnown: false,
      birthPlace: body.birthPlace,
      timezone: body.timezone,
      longitude: body.longitude ?? null,
      gender: body.gender === 'female' ? 'female' : 'male',
    }, lang);

    return NextResponse.json({ facts: yearFacts(built.chart) });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'UNKNOWN';
    if (detail === 'INVALID_TIMEZONE' || detail === 'INVALID_DATE' || detail === 'INVALID_TIME') {
      return NextResponse.json({ error: detail }, { status: 400 });
    }
    return NextResponse.json({ error: 'SERVER_ERROR', detail }, { status: 500 });
  }
}