import { REALTIME_QUOTE_POLICY } from '@/lib/dodo-realtime-quote';
import { normalizeDodoPostalCode } from '@/lib/dodo-billing-postal';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdmin } from '@/lib/supabase/admin';
import { isDemoMode } from '@/lib/demo';
import { getPaymentProvider, isPaymentsConfigured } from '@/lib/payments/config';
import { createDodoCheckout, FULL_REPORT_CURRENCY, PRODUCT_AMOUNT, isSynastryCheckoutEnabled, resolveDodoRealtimePending, usesDodoRealtimeCheckout, type DodoBilling, type ProductCode } from '@/lib/dodo';

export const runtime = 'nodejs';

/** 只接受标准 UUID，避免把任意字符串写进 orders.report_id。 */
function isUuid(v: unknown): v is string {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

/**
 * POST /api/dodo/checkout — 创建 Dodo 托管 Checkout，返回跳转 URL。
 * Body: { productId: 'full_report' }
 *
 * 金额与商品都来自服务端，不接收前端价格；每次支付尝试新建本地订单与 session。
 * 展示币种交给 Dodo 按账单国家自适应定价，本地订单仍以 USD 记账。
 */
export async function POST(request: Request) {
  if (isDemoMode()) return NextResponse.json({ error: 'DEMO_MODE' }, { status: 400 });
  if (getPaymentProvider() !== 'dodo' || !isPaymentsConfigured()) {
    return NextResponse.json({ error: 'PAYMENTS_NOT_CONFIGURED' }, { status: 503 });
  }

  let unpublishedOrderId: string | null = null;
  try {
    const body = await request.json() as { productId?: string; reportId?: string; country?: unknown; postalCode?: unknown };
    const productCode = body.productId;
    if (productCode !== 'full_report' && productCode !== 'synastry_report') {
      return NextResponse.json({ error: 'INVALID_PRODUCT' }, { status: 400 });
    }
    // 可选：记录本次购买对应的报告，支付成功后把用户带回自己的报告页（而非样品页）。
    let reportId = isUuid(body.reportId) ? body.reportId : null;
    // 合盘默认不开放：开关未显式打开时，在登录校验与任何写库、调用 Dodo 之前就拒绝，
    // 直接把接口地址拿出来请求也拿不到结账链接。
    if (productCode === 'synastry_report' && !isSynastryCheckoutEnabled()) {
      return NextResponse.json({ error: 'SYNASTRY_CLOSED' }, { status: 503 });
    }
    if (productCode === 'synastry_report' && !process.env.DODO_PAYMENTS_SYNASTRY_PRODUCT_ID) {
      return NextResponse.json({ error: 'PAYMENTS_NOT_CONFIGURED' }, { status: 503 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'NEED_LOGIN' }, { status: 401 });

    let billing: DodoBilling | undefined;
    if (usesDodoRealtimeCheckout()) {
      if (!user.email) return NextResponse.json({ error: 'BILLING_EMAIL_REQUIRED' }, { status: 400 });
      const country = typeof body.country === 'string' ? body.country : '';
      const zipcode = normalizeDodoPostalCode(country, body.postalCode);
      if (zipcode === null) {
        return NextResponse.json({ error: 'BILLING_REQUIRED' }, { status: 400 });
      }
      billing = { country: country as DodoBilling['country'], zipcode };
    }

    const admin = createAdmin();
    // 只认本人报告：否则宁可不关联，让成功页回退到账户页。
    // 同时记下报告的命盘：付款后按命盘发放永久权益（migrations/011）。
    let chartId: string | null = null;
    if (reportId) {
      const { data: rep } = await admin
        .from('reports')
        .select('id, user_id, chart_id')
        .eq('id', reportId)
        .maybeSingle();
      if (!rep || rep.user_id !== user.id) {
        reportId = null;
      } else {
        chartId = (rep.chart_id as string | null) ?? null;
      }
    }

    // 商品规则：$9.99 只解锁「指定的这一张命盘」，没有明确购买对象就不下单，
    // 避免出现无法判定归属的订单（前端的选盘入口在 /account）。
    if (productCode === 'full_report' && !chartId) {
      return NextResponse.json({ error: 'CHART_REQUIRED' }, { status: 400 });
    }

    // 防重复收费：这张命盘已买断，或手里还有一次未绑定的购买时，不再新建订单。
    if (productCode === 'full_report') {
      if (chartId) {
        const { data: chartEnt } = await admin
          .from('chart_entitlements')
          .select('id')
          .eq('chart_id', chartId)
          .eq('user_id', user.id)
          .is('revoked_at', null)
          .maybeSingle();
        if (chartEnt) return NextResponse.json({ error: 'ALREADY_UNLOCKED' }, { status: 409 });
      }
      const { data: credit } = await admin
        .from('chart_entitlements')
        .select('id')
        .eq('user_id', user.id)
        .is('chart_id', null)
        .is('revoked_at', null)
        .maybeSingle();
      if (credit) return NextResponse.json({ error: 'ALREADY_UNLOCKED' }, { status: 409 });
      if (billing) {
        const { data: pending, error: pendingError } = await admin.from('orders')
          .select('id').eq('user_id', user.id).eq('chart_id', chartId)
          .eq('product_code', productCode).eq('status', 'pending').maybeSingle();
        if (pendingError) throw pendingError;
        if (pending) {
          const result = await resolveDodoRealtimePending(pending.id);
          if (result === 'paid') return NextResponse.json({ error: 'ALREADY_UNLOCKED' }, { status: 409 });
          if (result === 'pending') return NextResponse.json({ error: 'ALREADY_PENDING' }, { status: 409 });
        }
      }
    }

    const { data: order, error } = await admin
      .from('orders')
      .insert({
        user_id: user.id,
        amount: PRODUCT_AMOUNT[productCode],
        currency: FULL_REPORT_CURRENCY,
        product_code: productCode,
        report_id: reportId,
        chart_id: productCode === 'full_report' ? chartId : null,
        payment_provider: 'dodo',
        status: 'pending',
        ...(billing ? { price_id: REALTIME_QUOTE_POLICY } : {}),
      })
      .select('id')
      .single();
    if (error) {
      // 并发点击：同一用户同一命盘的 pending 订单唯一索引（migrations/012）兜底。
      if ((error as { code?: string }).code === '23505') {
        return NextResponse.json({ error: 'ALREADY_PENDING' }, { status: 409 });
      }
      throw error;
    }

    unpublishedOrderId = order.id;
    if (billing && productCode === 'full_report') {
      // An earlier payment may have succeeded between eligibility and INSERT.
      // Check again while this attempt holds the pending-only unique constraint.
      const { data: existing, error: checkError } = await admin.from('chart_entitlements')
        .select('id').eq('user_id', user.id).is('revoked_at', null)
        .or(`chart_id.eq.${chartId},chart_id.is.null`).limit(1).maybeSingle();
      if (checkError) throw checkError;
      if (existing) {
        const { error: cleanupError } = await admin.from('orders').delete()
          .eq('id', order.id).eq('status', 'pending').is('checkout_session_id', null);
        if (cleanupError) throw cleanupError;
        unpublishedOrderId = null;
        return NextResponse.json({ error: 'ALREADY_UNLOCKED' }, { status: 409 });
      }
    }
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
    const displayName = (user.user_metadata?.display_name as string | undefined) ?? null;
    const session = await createDodoCheckout({
      orderId: order.id,
      userId: user.id,
      email: user.email,
      customerName: displayName,
      siteUrl,
      productCode,
      billing,
    });

    // 先落库再返回跳转地址，Webhook 才能按 session 找回订单。
    const { data: published, error: updErr } = await admin
      .from('orders')
      .update({
        checkout_session_id: session.sessionId,
        ...(session.quote ? { dodo_realtime_quote: session.quote, provider_order_id: session.quote.paymentId } : {}),
      })
      .eq('id', order.id).eq('status', 'pending').is('checkout_session_id', null)
      .select('id').single();
    if (updErr || !published) throw updErr ?? new Error('DODO_ORDER_BIND_FAILED');
    unpublishedOrderId = null;

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (unpublishedOrderId) {
      const { error: cleanupError } = await createAdmin().from('orders').delete()
        .eq('id', unpublishedOrderId).eq('status', 'pending').is('checkout_session_id', null);
      if (cleanupError) console.error('dodo unpublished checkout cleanup failed', cleanupError.code);
    }
    // Provider errors may contain billing and customer details; do not expose the provider body.
    console.error('dodo checkout failed', error instanceof Error ? error.name : 'unknown');
    return NextResponse.json({ error: 'CHECKOUT_FAILED' }, { status: 500 });
  }
}
