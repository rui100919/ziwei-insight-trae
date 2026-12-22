import DodoPayments from 'dodopayments';
import { canExpireRealtimeCheckout, matchesDodoRealtimeQuote, recordDodoRealtimeQuote, REALTIME_QUOTE_POLICY, type DodoRealtimeQuote } from './dodo-realtime-quote';
import { createAdmin } from '@/lib/supabase/admin';
import { FX_FEE_POLICY, matchesDodoAmount } from './dodo-amount';
import { dodoCheckoutFlags } from './dodo-checkout-flags';
import { shouldRevokeDodoRefund, type DodoRefundLike } from './dodo-refund';
export type { DodoRefundLike } from './dodo-refund';

/**
 * Dodo Payments 服务端客户端（通过环境变量选择测试或正式模式）。
 *
 * 安全约定：
 * - DODO_PAYMENTS_API_KEY / DODO_PAYMENTS_WEBHOOK_KEY 只在服务端使用，绝不加 NEXT_PUBLIC_ 前缀。
 * - 创建 Checkout 与核实支付都以服务端订单为准，不采信前端传来的金额或状态。
 * - 订单金额由服务端下单时写入，Dodo 返回金额必须与该订单金额匹配才发货。
 *   （按订单校验可兼容调价前后的历史订单：9.90 的旧订单与 9.99 的新订单各自成立。）
 */

export const FULL_REPORT_AMOUNT = 9.99;
export const FULL_REPORT_CURRENCY = 'USD';
/** 当前售价（分），仅用于创建订单；发货校验以订单自身金额为准。 */
export const FULL_REPORT_AMOUNT_CENTS = Math.round(FULL_REPORT_AMOUNT * 100);

/** 合盘报告：独立 SKU，权益按订单的 product_code 发放（见 migrations/009）。 */
export const SYNASTRY_AMOUNT = 14.99;
export const SYNASTRY_AMOUNT_CENTS = Math.round(SYNASTRY_AMOUNT * 100);

export type ProductCode = 'full_report' | 'synastry_report';

export const PRODUCT_AMOUNT: Record<ProductCode, number> = {
  full_report: FULL_REPORT_AMOUNT,
  synastry_report: SYNASTRY_AMOUNT,
};

/** 默认使用测试模式，只有显式配置 live_mode 才会进入正式支付环境。 */
function dodoEnvironment(): 'test_mode' | 'live_mode' {
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT ?? 'test_mode';
  if (environment !== 'test_mode' && environment !== 'live_mode') {
    throw new Error('DODO_INVALID_ENVIRONMENT');
  }
  return environment;
}

let cached: DodoPayments | null = null;

export function getDodo(): DodoPayments {
  if (cached) return cached;
  const key = process.env.DODO_PAYMENTS_API_KEY;
  if (!key) throw new Error('DODO_NOT_CONFIGURED');
  cached = new DodoPayments({ bearerToken: key, environment: dodoEnvironment() });
  return cached;
}

/**
 * 合盘（第二批功能）收款开关。
 * 默认关闭：只有显式设置 SYNASTRY_CHECKOUT_ENABLED=true 才允许创建新的合盘订单。
 * 即使商品 ID 已经配置，也不会因为误配而开始收款。
 */
export function isSynastryCheckoutEnabled(): boolean {
  return process.env.SYNASTRY_CHECKOUT_ENABLED === 'true';
}

/** 是否配置了 Dodo（API Key 与商品 ID 齐全即可购买）。 */
export function isDodoConfigured(): boolean {
  return Boolean(process.env.DODO_PAYMENTS_API_KEY && process.env.DODO_PAYMENTS_PRODUCT_ID);
}

/** 调用方传入的数据不符合发货条件；这类错误重试也不会成功，Webhook 不应要求重投。 */
export class DodoValidationError extends Error {}

export type DodoCheckoutSession = {
  sessionId: string;
  url: string;
  quote: DodoRealtimeQuote | null;
};

export type DodoBilling = { country: NonNullable<Parameters<DodoPayments['checkoutSessions']['create']>[0]['billing_address']>['country']; zipcode: string };

export function usesDodoRealtimeCheckout() {
  return process.env.DODO_REALTIME_CHECKOUT === 'true';
}

/**
 * 创建一次性托管 Checkout。
 * Dodo 的 checkout_url 是一次性的，每次支付尝试都必须新建，不能复用。
 */
export async function createDodoCheckout(params: {
  orderId: string;
  userId: string;
  email?: string | null;
  customerName?: string | null;
  siteUrl: string;
  productCode?: ProductCode;
  billing?: DodoBilling;
}): Promise<DodoCheckoutSession> {
  const productCode: ProductCode = params.productCode ?? 'full_report';
  const productId =
    productCode === 'synastry_report'
      ? process.env.DODO_PAYMENTS_SYNASTRY_PRODUCT_ID
      : process.env.DODO_PAYMENTS_PRODUCT_ID;
  if (!productId) {
    throw new Error(productCode === 'synastry_report' ? 'DODO_SYNASTRY_NOT_CONFIGURED' : 'DODO_NOT_CONFIGURED');
  }

  const email = params.email ?? null;
  const merchantPaysFx = productCode === 'full_report' && process.env.DODO_FX_FEES_INCLUSIVE === 'true';
  const automaticCurrencyOnly = process.env.DODO_AUTO_CURRENCY_ONLY === 'true' ||
    (process.env.DODO_AUTO_CURRENCY_ONLY === undefined && dodoEnvironment() === 'test_mode' && merchantPaysFx);
  const dodo = getDodo();
  if (params.billing) {
    // Never open an adaptive quote for a product with a different catalog base.
    const [product, localized] = await Promise.all([
      dodo.products.retrieve(productId), dodo.products.localizedPrices.list(productId),
    ]);
    const price = product.price;
    if (product.product_id !== productId || price.type !== 'one_time_price' ||
        price.currency !== FULL_REPORT_CURRENCY || price.price !== Math.round(PRODUCT_AMOUNT[productCode] * 100) ||
        price.pay_what_you_want || price.purchasing_power_parity ||
        (price.discount_bps ?? price.discount ?? 0) !== 0 || localized.items.length !== 0) {
      throw new Error('DODO_CATALOG_PRICE_MISMATCH');
    }
    if (!email) throw new Error('DODO_EMAIL_REQUIRED');
  }
  const session = await dodo.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    // 不指定 billing_currency：Dodo 自适应定价会按账单国家展示当地币种（CN→CNY、DE→EUR…），
    // 结算币种不一定是 USD；发货前仍须核对结算币种及金额。
    ...(params.billing ? { confirm: true, minimal_address: true, billing_address: params.billing } : {}),
    feature_flags: params.billing ? {
      allow_currency_selection: false,
      allow_discount_code: false,
      allow_editing_addons: false,
      allow_customer_editing_country: false,
      allow_customer_editing_zipcode: false,
    } : dodoCheckoutFlags({ automaticCurrencyOnly, merchantPaysFx }),
    customer: email
      ? { email, name: params.customerName?.trim() || email.split('@')[0] }
      : undefined,
    return_url: `${params.siteUrl}/payment/success?provider=dodo&order_id=${params.orderId}&product=${productCode}`,
    cancel_url:
      productCode === 'synastry_report'
        ? `${params.siteUrl}/synastry/new?canceled=1`
        : `${params.siteUrl}/full-preview?canceled=1`,
    metadata: {
      order_id: params.orderId,
      user_id: params.userId,
      product_code: productCode,
      ...(params.billing ? { fx_fee_policy: REALTIME_QUOTE_POLICY } : merchantPaysFx ? { fx_fee_policy: FX_FEE_POLICY } : {}),
    },
  });

  if (!session.checkout_url) throw new Error('DODO_CHECKOUT_URL_MISSING');
  if (!params.billing) return { sessionId: session.session_id, url: session.checkout_url, quote: null };
  const hosted = new URL(session.checkout_url);
  const expectedHost = dodoEnvironment() === 'test_mode' ? 'test.checkout.dodopayments.com' : 'checkout.dodopayments.com';
  if (hosted.protocol !== 'https:' || hosted.host !== expectedHost || hosted.username || hosted.password || !session.payment_id) {
    throw new Error('DODO_UNEXPECTED_CHECKOUT_TARGET');
  }
  const [payment, checkout] = await Promise.all([
    dodo.payments.retrieve(session.payment_id), dodo.checkoutSessions.retrieve(session.session_id),
  ]);
  const quote = recordDodoRealtimeQuote({
    id: params.orderId, userId: params.userId, productId, productCode,
    currency: FULL_REPORT_CURRENCY, cents: Math.round(PRODUCT_AMOUNT[productCode] * 100),
  }, checkout, payment);
  if (!quote) throw new Error('DODO_INVALID_INITIAL_QUOTE');
  return { sessionId: session.session_id, url: session.checkout_url, quote };
}

/** 发货所需的 Dodo 支付字段；Webhook 与主动查询返回的结构一致。 */
export type DodoPaymentLike = {
  payment_id: string;
  checkout_session_id?: string | null;
  metadata?: Record<string, string | number | boolean> | null;
  status?: string | null;
  currency: string;
  total_amount: number;
  tax?: number | null;
  settlement_currency?: string | null;
  settlement_amount?: number | null;
  settlement_tax?: number | null;
  product_cart?: ReadonlyArray<{ product_id?: string; quantity?: number; addons?: readonly unknown[] | null }> | null;
  discount_id?: string | null;
  discounts?: readonly unknown[] | null;
};

/**
 * 校验 Dodo 支付并幂等发货。
 *
 * 只接受 `succeeded` 的支付；以 checkout_session_id 找回本地订单，
 * 再核对 metadata、币种和金额，全部通过后才发放 full_report 权益。
 */
export async function fulfillDodoPayment(
  payment: DodoPaymentLike,
  expectedOrderId?: string,
): Promise<{ orderId: string; alreadyPaid: boolean }> {
  const sessionId = payment.checkout_session_id;
  if (!sessionId) throw new DodoValidationError('DODO_SESSION_MISSING');
  if (payment.status !== 'succeeded') throw new DodoValidationError('DODO_PAYMENT_NOT_SUCCEEDED');

  const admin = createAdmin();
  const { data: order, error } = await admin
    .from('orders')
    .select('id, user_id, amount, status, currency, payment_provider, product_code, price_id, provider_order_id')
    .eq('checkout_session_id', sessionId)
    .maybeSingle();
  if (error) throw error;
  if (!order) throw new DodoValidationError('DODO_ORDER_NOT_FOUND');
  if (order.payment_provider !== 'dodo') throw new DodoValidationError('DODO_ORDER_PROVIDER_MISMATCH');
  if (expectedOrderId && order.id !== expectedOrderId) throw new DodoValidationError('DODO_ORDER_MISMATCH');

  // metadata 是辅助证据：存在就必须与本地订单一致，但不作为订单定位依据。
  const metadata = payment.metadata ?? {};
  if (metadata.order_id && String(metadata.order_id) !== order.id) {
    throw new DodoValidationError('DODO_ORDER_MISMATCH');
  }
  if (metadata.user_id && String(metadata.user_id) !== String(order.user_id)) {
    throw new DodoValidationError('DODO_ORDER_MISMATCH');
  }

  if (order.price_id === REALTIME_QUOTE_POLICY || metadata.fx_fee_policy === REALTIME_QUOTE_POLICY) {
    if (order.price_id !== REALTIME_QUOTE_POLICY) throw new DodoValidationError('DODO_QUOTE_ORDER_MISMATCH');
    const { data: row, error: quoteError } = await admin.from('orders')
      .select('dodo_realtime_quote').eq('id', order.id).single();
    if (quoteError) throw quoteError;
    const quote = row.dodo_realtime_quote as DodoRealtimeQuote | null;
    if (!quote || quote.paymentId !== payment.payment_id) throw new DodoValidationError('DODO_BOUND_QUOTE_MISSING');
    if (order.status === 'paid' && order.provider_order_id === quote.paymentId) return { orderId: order.id, alreadyPaid: true };
    const [verified, checkout] = await Promise.all([
      getDodo().payments.retrieve(quote.paymentId),
      getDodo().checkoutSessions.retrieve(sessionId),
    ]);
    // The API can lag behind the signed webhook. Allow provider redelivery.
    if (verified.status !== 'succeeded' || checkout.payment_status !== 'succeeded') {
      throw new Error('DODO_SUCCESS_NOT_YET_CONFIRMED');
    }
    if (!matchesDodoRealtimeQuote({
      id: order.id, userId: order.user_id, productId: quote.productId, productCode: order.product_code,
      currency: order.currency, cents: Math.round(Number(order.amount) * 100),
    }, quote, checkout, verified)) throw new DodoValidationError('DODO_BOUND_QUOTE_MISMATCH');
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency: verified.currency }).resolvedOptions().maximumFractionDigits ?? 2;
    const { data: result, error: rpcError } = await admin.rpc('fulfill_checkout', {
      p_order_id: order.id,
      p_provider_order_id: quote.paymentId,
      p_amount_total: order.amount, // Ledger remains USD; local charged amount lives in the snapshot.
      p_currency_display: verified.currency,
      p_amount_tax: quote.chargeTaxMinor / (10 ** digits),
    });
    if (rpcError) throw rpcError;
    return { orderId: order.id, alreadyPaid: result === 'already_paid' };
  }

  // 自适应定价下，客户支付币种（如 CNY）可能不同于本地订单；商户结算字段才与订单计价一致。
  const settlementCurrency = payment.settlement_currency ?? payment.currency;
  if (settlementCurrency.toUpperCase() !== order.currency.toUpperCase()) {
    throw new DodoValidationError('DODO_CURRENCY_MISMATCH');
  }

  const total = Number(payment.settlement_amount ?? payment.total_amount);
  const tax = Number(payment.settlement_tax ?? payment.tax ?? 0);
  if (!Number.isFinite(total) || !Number.isFinite(tax) || tax < 0 || tax > total) {
    throw new DodoValidationError('DODO_AMOUNT_INVALID');
  }
  // 以订单自身金额为准（下单时由服务端写入），而不是当前售价常量：
  // 这样调价前创建的 9.90 订单仍能正常发货，也不会因为改常量而放宽校验。
  const expectedCents = Math.round(Number(order.amount) * 100);
  if (!Number.isFinite(expectedCents) || expectedCents <= 0) {
    throw new DodoValidationError('DODO_AMOUNT_INVALID');
  }
  if (!matchesDodoAmount(payment, {
    id: order.id,
    userId: order.user_id,
    currency: order.currency.toUpperCase(),
    productCode: order.product_code,
    productId: process.env.DODO_PAYMENTS_PRODUCT_ID,
    expectedCents,
  }, total, tax)) throw new DodoValidationError('DODO_AMOUNT_MISMATCH');

  if (order.status === 'paid') return { orderId: order.id, alreadyPaid: true };

  const { error: rpcError } = await admin.rpc('fulfill_checkout', {
    p_order_id: order.id,
    p_provider_order_id: payment.payment_id,
    p_amount_total: order.amount,
    p_currency_display: settlementCurrency.toUpperCase(),
    p_amount_tax: tax / 100,
  });
  if (rpcError) throw rpcError;

  return { orderId: order.id, alreadyPaid: false };
}


/** Before opening a new checkout, resolve the previous attempt without allowing simultaneous charges. */
export async function resolveDodoRealtimePending(orderId: string): Promise<'expired' | 'paid' | 'pending'> {
  const admin = createAdmin();
  const { data: order, error } = await admin.from('orders')
    .select('id, status, price_id, dodo_realtime_quote, checkout_session_id, provider_order_id')
    .eq('id', orderId).single();
  if (error) throw error;
  if (order.status === 'paid') return 'paid';
  if (order.status === 'expired' || order.status === 'refunded') return 'expired';
  const quote = order.dodo_realtime_quote as DodoRealtimeQuote | null;
  if (order.price_id !== REALTIME_QUOTE_POLICY || !quote ||
      order.checkout_session_id !== quote.checkoutSessionId ||
      order.provider_order_id !== quote.paymentId) return 'pending';
  const dodo = getDodo();
  const [session, payment] = await Promise.all([
    dodo.checkoutSessions.retrieve(quote.checkoutSessionId), dodo.payments.retrieve(quote.paymentId),
  ]);
  if (session.payment_status === 'succeeded' && payment.status === 'succeeded') {
    await fulfillDodoPayment(payment, order.id);
    return 'paid';
  }
  if (!canExpireRealtimeCheckout(Date.now(), quote, session, payment)) return 'pending';
  const { data: closed, error: closeError } = await admin.from('orders').update({ status: 'expired' })
    .eq('id', order.id).eq('status', 'pending').eq('checkout_session_id', quote.checkoutSessionId)
    .select('id').maybeSingle();
  if (closeError) throw closeError;
  return closed ? 'expired' : 'pending';
}

/**
 * 退款成功 → 订单置 refunded 并回收 full_report 权益。
 *
 * 以 payment_id 找回本地订单（发货时已存进 provider_order_id）；
 * 幂等：已退款的订单重复回调直接返回 already_refunded。
 */
export async function revokeDodoRefund(refund: DodoRefundLike): Promise<{ status: string }> {
  if (refund.status !== 'succeeded') throw new DodoValidationError('DODO_REFUND_NOT_SUCCEEDED');
  if (!refund.payment_id) throw new DodoValidationError('DODO_PAYMENT_ID_MISSING');
  if (!(await shouldRevokeDodoRefund(refund, async paymentId =>
    (await getDodo().payments.retrieve(paymentId)).refund_status,
  ))) return { status: 'not_fully_refunded' };

  const admin = createAdmin();
  const { data, error } = await admin.rpc('refund_checkout', {
    p_provider_order_id: refund.payment_id,
  });
  if (error) {
    // 本地没有这笔订单（例如非本站发起的支付）属于校验类失败，重投也不会成功。
    if (error.code === 'P0002' || error.message.includes('ORDER_NOT_FOUND')) {
      throw new DodoValidationError('DODO_REFUND_ORDER_NOT_FOUND');
    }
    throw error;
  }
  return { status: String(data) };
}
