import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { isPaymentsConfigured, getPaymentProvider } from '@/lib/payments/config';

export const runtime = 'nodejs';

/**
 * GET /api/payment/entitlement — 前端展示购买/解锁状态
 * 返回：isDemo, paymentsEnabled, loggedIn, unlocked, synastryUnlocked
 *
 * unlocked 只表示紫微完整报告权益；合盘是独立 SKU，用 synastryUnlocked 单独返回，
 * 不改动原有字段语义。已生成过报告（consumed）也算已购买。
 */
export async function GET() {
  const demo = isDemoMode();
  if (demo) {
    return NextResponse.json({ isDemo: true, paymentsEnabled: false, loggedIn: true, unlocked: true, synastryUnlocked: false });
  }

  const paymentsEnabled = isPaymentsConfigured();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ isDemo: false, paymentsEnabled, provider: getPaymentProvider(), loggedIn: false, unlocked: false, synastryUnlocked: false });
  }

  // 011 起完整报告权益按命盘发放（chart_entitlements，写权限仅在 service_role）；
  // 账户级 available 只剩「迁移前的历史购买」和「已付款未绑定」两种可能。
  // 任一存在都算购买过完整报告——否则已付费用户在这些界面会看到「未购买」，
  // 进而被引导重复付款。
  const [{ data: ent }, { data: chartEnt }] = await Promise.all([
    supabase
      .from('user_entitlements')
      .select('status')
      .eq('user_id', user.id)
      .eq('benefit_code', 'full_report')
      .eq('status', 'available')
      .maybeSingle(),
    supabase
      .from('chart_entitlements')
      .select('id')
      .eq('user_id', user.id)
      .is('revoked_at', null)
      .limit(1)
      .maybeSingle(),
  ]);

  const { data: synastryEnt } = await supabase
    .from('user_entitlements')
    .select('status')
    .eq('user_id', user.id)
    .eq('benefit_code', 'synastry_report')
    .in('status', ['available', 'consumed'])
    .maybeSingle();

  return NextResponse.json({
    isDemo: false,
    paymentsEnabled,
    provider: getPaymentProvider(),
    loggedIn: true,
    unlocked: Boolean(ent || chartEnt),
    synastryUnlocked: Boolean(synastryEnt),
  });
}
