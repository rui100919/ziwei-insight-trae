// Dodo's merchant-paid Adaptive Currency band for orders below USD 500 is
// documented as 4%. The observed sandbox callback removes the markup from
// the settlement value (USD 9.99 / 1.04 -> USD 9.61), not from the order.
export const FX_FEE_POLICY = 'merchant_inclusive_usd_under_500_v1';

interface FxPayment {
  currency: string;
  total_amount: number;
  tax?: number | null;
  settlement_currency?: string | null;
  settlement_amount?: number | null;
  settlement_tax?: number | null;
  metadata?: Record<string, string | number | boolean> | null;
  product_cart?: ReadonlyArray<{ product_id?: string; quantity?: number; addons?: readonly unknown[] | null }> | null;
  discount_id?: string | null;
  discounts?: readonly unknown[] | null;
}

export function matchesDodoAmount(
  payment: FxPayment,
  order: { id: string; userId: string; currency: string; productCode: string; productId?: string; expectedCents: number },
  total: number,
  tax: number,
): boolean {
  const withinCent = (actual: number, expected: number) => Math.abs(actual - expected) <= 1;
  // Preserve the existing policy (including existing and in-flight orders).
  if (withinCent(total - tax, order.expectedCents) || withinCent(total, order.expectedCents)) return true;

  // Only a new, server-created checkout tagged with the exact policy can use
  // this path. The caller has already authenticated the provider response and
  // bound the successful payment's session ID to this order.
  const metadata = payment.metadata;
  const cart = payment.product_cart;
  if (metadata?.fx_fee_policy !== FX_FEE_POLICY || metadata.order_id !== order.id ||
      metadata.user_id !== order.userId || metadata.product_code !== order.productCode ||
      order.productCode !== 'full_report' ||
      order.currency !== 'USD' || payment.settlement_currency !== 'USD' ||
      !/^[A-Z]{3}$/.test(payment.currency) || payment.currency === 'USD' ||
      !Number.isSafeInteger(order.expectedCents) || order.expectedCents <= 0 || order.expectedCents >= 50000 ||
      !Number.isSafeInteger(payment.settlement_amount) || !Number.isSafeInteger(payment.settlement_tax) ||
      !Number.isSafeInteger(payment.total_amount) || payment.total_amount <= 0 ||
      !Number.isSafeInteger(payment.tax) || payment.tax! < 0 || payment.tax! >= payment.total_amount ||
      payment.discount_id !== null ||
      !(payment.discounts === null || (Array.isArray(payment.discounts) && payment.discounts.length === 0)) ||
      !order.productId || !cart || cart.length !== 1 || cart[0]?.product_id !== order.productId ||
      cart[0]?.quantity !== 1 || !Array.isArray(cart[0]?.addons) || cart[0].addons.length !== 0) return false;

  return withinCent(total - tax, Math.round(order.expectedCents * 100 / 104));
}
