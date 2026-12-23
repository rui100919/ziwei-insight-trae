import { NextResponse } from 'next/server';
import { candidateCharts, type CandidateInput } from '@/lib/ziwei/candidates';
import { checkRateLimit, clientKey } from '@/lib/rate-limit';
import { isLang, type Lang } from '@/lib/i18n';
import { scheduleChartMetric } from '@/lib/chart-daily-metrics';

export const runtime = 'nodejs';

/**
 * 出生时辰未知时，并排给出十二个时段的候选盘。
 *
 * 每个候选都按对应钟表时间真实排盘（含真太阳时校正），与用户选定后的最终解读一致；
 * 这里不写库、不消耗免费额度、不生成任何解读。
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(clientKey(request, 'chart-candidates'), 15, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'RATE_LIMITED', retryAfter: rl.retryAfter },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  try {
    const body = await request.json() as CandidateInput & { lang?: Lang };
    if (!body.birthDate || !body.birthPlace || !body.timezone) {
      return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
    }
    const lang: Lang = isLang(body.lang) ? body.lang : 'zh';
    const candidates = candidateCharts({
      birthDate: body.birthDate,
      birthPlace: body.birthPlace,
      timezone: body.timezone,
      longitude: body.longitude ?? null,
      gender: body.gender === 'female' ? 'female' : 'male',
    }, lang);

    const response = NextResponse.json({ candidates });
    // This endpoint is one request in the unknown-time flow; count here only.
    scheduleChartMetric('unknown_candidates_served', lang);
    return response;
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'UNKNOWN';
    if (detail === 'INVALID_TIMEZONE' || detail === 'INVALID_DATE' || detail === 'INVALID_TIME') {
      return NextResponse.json({ error: detail }, { status: 400 });
    }
    return NextResponse.json({ error: 'SERVER_ERROR', detail }, { status: 500 });
  }
}