/**
 * Match amounts from the exact hosted payment Dodo initialized before card
 * entry. No exchange rate or fixed local prices are used on the server.
 * Only use authenticated Dodo API results and a DB-admin-written quote.
 */
export const REALTIME_QUOTE_POLICY = 'dodo_realtime_bound_quote_v1';
const isMinor = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
const id = (v: unknown, prefix: string): v is string =>
  typeof v === 'string' && v.startsWith(prefix) && /^[a-zA-Z0-9_]{5,128}$/.test(v);

type Order = {
  id: string; userId: string; productId: string; productCode: string;
  cents: number; currency: string;
};
type ProviderSession = {
  id: string; payment_id?: string | null; payment_status?: string | null;
};
type ProviderPayment = {
  payment_id: string;
  checkout_session_id?: string | null;
  currency: string;
  status?: string | null;
  total_amount: number;
  tax?: number | null;
  product_cart?: ReadonlyArray<{product_id?: string; quantity?: number; addons?: readonly unknown[] | null}> | null;
  metadata?: Record<string, unknown> | null;
  discount_id?: string | null;
  discount_ids?: readonly string[] | null;
  discounts?: readonly unknown[] | null;
  refund_status?: string | null;
};

export type DodoRealtimeQuote = {
  policy: typeof REALTIME_QUOTE_POLICY;
  orderId: string;
  userId: string;
  productId: string;
  productCode: string;
  baseCents: number;
  baseCurrency: 'USD';
  paymentId: string;
  checkoutSessionId: string;
  chargeCurrency: string;
  chargeTotalMinor: number;
  chargeTaxMinor: number;
};

function commonCheck(order: Order, session: ProviderSession, payment: ProviderPayment) {
  const meta = payment.metadata;
  const item = payment.product_cart?.[0];
  return order.currency === 'USD' && isMinor(order.cents) && order.cents > 0 &&
    id(session.id, 'cks_') && id(payment.payment_id, 'pay_') &&
    session.payment_id === payment.payment_id && session.id === payment.checkout_session_id &&
    meta?.fx_fee_policy === REALTIME_QUOTE_POLICY && meta.order_id === order.id &&
    meta.user_id === order.userId && meta.product_code === order.productCode &&
    payment.product_cart?.length === 1 && item?.product_id === order.productId &&
    item?.quantity === 1 && (item.addons == null || (Array.isArray(item.addons) && item.addons.length === 0)) &&
    payment.discount_id == null &&
    (payment.discount_ids == null || (Array.isArray(payment.discount_ids) && payment.discount_ids.length === 0)) &&
    (payment.discounts == null || (Array.isArray(payment.discounts) && payment.discounts.length === 0)) &&
    isMinor(payment.total_amount) && isMinor(payment.tax) && payment.total_amount > payment.tax;
}

/** Invoke before returning the hosted URL. Never make a quote from a success webhook. */
export function recordDodoRealtimeQuote(
  order: Order, session: ProviderSession, payment: ProviderPayment,
): DodoRealtimeQuote | null {
  if (session.payment_status !== 'requires_payment_method' || payment.status !== 'requires_payment_method' ||
      !/^[A-Z]{3}$/.test(payment.currency) ||
      !commonCheck(order, session, payment)) return null;
  return {
    policy: REALTIME_QUOTE_POLICY, orderId: order.id, userId: order.userId,
    productId: order.productId, productCode: order.productCode,
    baseCents: order.cents, baseCurrency: 'USD', paymentId: payment.payment_id,
    checkoutSessionId: session.id, chargeCurrency: payment.currency,
    chargeTotalMinor: payment.total_amount, chargeTaxMinor: payment.tax!,
  };
}

/** Invoke on signed success or server API recovery, using the saved quote and refreshed provider session. */
export function matchesDodoRealtimeQuote(
  order: Order, quote: DodoRealtimeQuote, session: ProviderSession, payment: ProviderPayment,
): boolean {
  return quote.policy === REALTIME_QUOTE_POLICY && quote.orderId === order.id &&
    quote.userId === order.userId && quote.productId === order.productId && quote.productCode === order.productCode &&
    quote.baseCents === order.cents && quote.baseCurrency === order.currency &&
    quote.paymentId === payment.payment_id && quote.checkoutSessionId === session.id &&
    /^[A-Z]{3}$/.test(quote.chargeCurrency) &&
    quote.chargeCurrency === payment.currency && quote.chargeTotalMinor === payment.total_amount &&
    quote.chargeTaxMinor === payment.tax && payment.status === 'succeeded' &&
    session.payment_status === 'succeeded' && (payment.refund_status == null || payment.refund_status === 'partial') &&
    commonCheck(order, session, payment);
}

/** Preconfirmed sessions are documented to expire after 15 minutes. Wait a
 * further five minutes and never close one that may have entered processing. */
export function canExpireRealtimeCheckout(
  now: number, quote: DodoRealtimeQuote,
  session: ProviderSession & { created_at: string }, payment: ProviderPayment,
): boolean {
  const created = Date.parse(session.created_at);
  const status = payment.status;
  return Number.isFinite(created) && now - created >= 20 * 60 * 1000 &&
    session.id === quote.checkoutSessionId && session.payment_id === quote.paymentId &&
    payment.checkout_session_id === session.id && payment.payment_id === quote.paymentId &&
    session.payment_status === status &&
    (status === 'requires_payment_method' || status === 'cancelled' || status === 'failed');
}
