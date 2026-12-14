import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdmin } from '@/lib/supabase/admin';
import { toPreviewChart } from '@/lib/chart-preview';
import type { ZiweiChart } from '@/lib/ziwei/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * 取某份报告的盘面 + 出生档案（仅本人可见）。
 *
 * 授权以「这份报告自己的命盘」为准（migrations/011 的 chart_entitlements）：
 * 买断哪张盘就只解锁哪张盘；账户里其他未购买的命盘仍然只给预览盘。
 * 已生成的完整报告本身就是已付款产物，本人查看始终返回完整盘面。
 */
export async function GET(request: Request) {
  const reportId = new URL(request.url).searchParams.get('report');
  if (!reportId) return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'NEED_LOGIN' }, { status: 401 });

  const admin = createAdmin();
  const { data: report } = await admin
    .from('reports')
    .select('id, user_id, report_type, status, locked_at, language, chart_id')
    .eq('id', reportId)
    .maybeSingle();
  if (!report || report.user_id !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }
  if (report.status === 'deleted' || report.locked_at) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const { data: chartRow } = await admin
    .from('charts')
    .select('chart_data, birth_profile_id')
    .eq('id', report.chart_id)
    .maybeSingle();
  if (!chartRow?.chart_data) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  const { data: bp } = await admin
    .from('birth_profiles')
    .select('label, birth_date, birth_time, birth_time_known, birth_place, timezone')
    .eq('id', chartRow.birth_profile_id)
    .maybeSingle();

  // 完整盘面：这张命盘已买断（migrations/011 的 chart_entitlements），
  // 或这份报告本身就是已付款生成的完整报告。
  // 账户级 available 额度不再解锁任何命盘的盘面，只作为「待绑定的一次购买」，
  // 所以它只影响能否升级本报告，不影响盘面裁剪。
  const [{ data: chartEnt }, { data: unboundEnt }] = await Promise.all([
    admin
      .from('chart_entitlements')
      .select('id')
      .eq('chart_id', report.chart_id)
      .eq('user_id', user.id)
      .is('revoked_at', null)
      .maybeSingle(),
    admin
      .from('chart_entitlements')
      .select('id')
      .eq('user_id', user.id)
      .is('chart_id', null)
      .is('revoked_at', null)
      .maybeSingle(),
  ]);
  const chartUnlocked = Boolean(chartEnt);
  const full = report.report_type === 'full' || chartUnlocked;

  return NextResponse.json({
    full,
    // 是否可以直接生成完整版（已买断本命盘，或手里有一次未绑定的购买）。
    entitled: full || Boolean(unboundEnt),
    chart: full
      ? chartRow.chart_data
      : toPreviewChart(chartRow.chart_data as unknown as ZiweiChart),
    profile: bp ? {
      label: bp.label ?? '',
      birthDate: bp.birth_date ?? '',
      birthTime: bp.birth_time ? String(bp.birth_time).slice(0, 5) : '',
      timeKnown: Boolean(bp.birth_time_known),
      birthPlace: bp.birth_place ?? '',
      timezone: bp.timezone ?? '',
    } : null,
    language: report.language,
    reportType: report.report_type,
  });
}