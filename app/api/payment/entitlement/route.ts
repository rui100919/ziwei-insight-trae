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
    return NextResponse.json({ isDemo: false, paymentsEnabled, loggedIn: false, unlocked: false, synastryUnlocked: false });
  }

  const { data: ent } = await supabase
    .from('user_entitlements')
    .select('status')
    .eq('user_id', user.id)
    .eq('benefit_code', 'full_report')
    .eq('status', 'available')
    .maybeSingle();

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
    unlocked: Boolean(ent),
    synastryUnlocked: Boolean(synastryEnt),
  });
}
