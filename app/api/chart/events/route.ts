import { NextResponse } from 'next/server';
import { candidateEventFacts, type EventInput } from '@/lib/ziwei/event-facts';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';

export const runtime = 'nodejs';

/**
 * 事件回溯：返回十二个候选盘在用户指定年份上的大限 / 流年事实。
 *
 * 只计算、不解读、不写库；像不像由用户在页面上自己判断。
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(clientKey(request, 'chart-events'), 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  try {
    const body = await request.json() as EventInput & { years?: unknown };
    if (!body.birthDate || !body.birthPlace || !body.timezone) {
      return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
    }
    const years = Array.isArray(body.years)
      ? [...new Set(body.years.filter((y): y is number => Number.isInteger(y)))]
      : [];
    const birthYear = Number(String(body.birthDate).slice(0, 4));
    if (years.length === 0 || years.length > 6
      || years.some((y) => y < birthYear || y < 1900 || y > 2100)) {
      return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
    }

    const candidates = candidateEventFacts({
      birthDate: body.birthDate,
      birthPlace: body.birthPlace,
      timezone: body.timezone,
      longitude: body.longitude ?? null,
      gender: body.gender === 'female' ? 'female' : 'male',
    }, years.sort((a, b) => a - b));

    return NextResponse.json({ candidates });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'UNKNOWN';
    if (detail === 'INVALID_TIMEZONE' || detail === 'INVALID_DATE' || detail === 'INVALID_TIME') {
      return NextResponse.json({ error: detail }, { status: 400 });
    }
    return NextResponse.json({ error: 'SERVER_ERROR', detail }, { status: 500 });
  }
}