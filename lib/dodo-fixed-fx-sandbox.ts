// Dedicated Dodo sandbox SKU. These exact cents are QA fixtures, not live prices.
export const QA_LOCAL_FX = 'test_fixed_eur_gbp_v1';
const PREVIEW = 'https://web-preview-93c05fea.up.railway.app';
const SKU = 'pdt_0NuSv6joShorBsvSOhcet';
const expectedLocal = { EUR: 937, GBP: 799 } as const;

export function isLocalFxSandbox(env: string | undefined, site: string | undefined): boolean {
  return env === 'test_mode' && site?.replace(/\/$/, '') === PREVIEW;
}

export function localFxFixtureSku(env: string | undefined, site: string | undefined): string {
  if (!isLocalFxSandbox(env, site)) throw new Error('SANDBOX_GUARD');
  return SKU;
}

type Money = {
  currency: string;
  total_amount: number;
  tax?: number | null;
  settlement_currency?: string | null;
  settlement_amount?: number | null;
  settlement_tax?: number | null;
};

type Payment = Money & {
  payment_id: string;
  status?: string | null;
  checkout_session_id?: string | null;
  metadata?: Record<string, string | number | boolean> | null;
  product_cart?: readonly { product_id?: string; quantity?: number; addons?: readonly unknown[] | null }[] | null;
  discount_id?: string | null;
  discounts?: readonly unknown[] | null;
};

type Order = { id: string; userId: string; checkoutId: string; product: string; currency: string; cents: number };
type Session = { id: string; payment_id?: string | null; payment_status?: string | null };

// The event must already have been authenticated, and the session returned by
// Dodo's server API. Metadata identifies a checkout policy; it is not a price.
export function matchesLocalFxFixture(
  event: Payment, order: Order, session: Session, env: string | undefined, site: string | undefined,
): boolean {
  if (!isLocalFxSandbox(env, site) || order.product !== 'full_report' ||
      order.currency !== 'USD' || order.cents !== 999 ||
      !(event.currency === 'EUR' || event.currency === 'GBP') ||
      event.status !== 'succeeded' ||
      event.checkout_session_id !== order.checkoutId || session.id !== order.checkoutId ||
      session.payment_id !== event.payment_id || session.payment_status !== 'succeeded') return false;

  const m = event.metadata;
  if (m?.fx_fee_policy !== QA_LOCAL_FX || m.order_id !== order.id ||
      m.user_id !== order.userId || m.product_code !== order.product) return false;

  const item = event.product_cart?.[0];
  if (event.product_cart?.length !== 1 || item?.product_id !== SKU || item.quantity !== 1 ||
      !Array.isArray(item.addons) || item.addons.length !== 0 || event.discount_id !== null ||
      !(event.discounts === null || (Array.isArray(event.discounts) && event.discounts.length === 0))) return false;

  const tax = event.tax;
  return typeof tax === 'number' && Number.isSafeInteger(tax) && tax >= 0 &&
    Number.isSafeInteger(event.total_amount) && event.total_amount - tax === expectedLocal[event.currency] &&
    event.settlement_currency === event.currency &&
    event.settlement_amount === event.total_amount && event.settlement_tax === tax;
}
