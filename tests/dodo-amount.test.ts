import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FX_FEE_POLICY, matchesDodoAmount } from '../lib/dodo-amount';

const order = { id: 'order', userId: 'owner', currency: 'USD', productCode: 'full_report', productId: 'pdt_test', expectedCents: 999 };
// Amounts from a successful mode-isolated KRW sandbox payment; identifiers
// are placeholders. This tests the validator, not real fulfillment.
const event = {
  currency: 'KRW', total_amount: 14775, tax: 1343, settlement_currency: 'USD',
  settlement_amount: 1057, settlement_tax: 96, discount_id: null, discounts: null,
  metadata: { fx_fee_policy: FX_FEE_POLICY, order_id: 'order', user_id: 'owner', product_code: 'full_report' },
  product_cart: [{ product_id: 'pdt_test', quantity: 1, addons: [] }],
};
const accepts = (patch: Partial<Omit<typeof event, 'discount_id' | 'discounts' | 'metadata' | 'product_cart'>> & {
  discount_id?: string | null; discounts?: unknown[] | null;
  metadata?: Record<string, string>; product_cart?: Array<{ product_id: string; quantity: number; addons: unknown[] }>;
} = {}, expected = order) => {
  const p = { ...event, ...patch };
  return matchesDodoAmount(p, expected, p.settlement_amount, p.settlement_tax);
};

test('confirmed KRW merchant-fee settlement matches the exact priced order after tax', () => assert.equal(accepts(), true));
test('existing buyer-fee and USD orders keep using full-price validation', () => {
  assert.equal(accepts({ metadata: {}, settlement_amount: 1099, settlement_tax: 100 }), true);
  assert.equal(accepts({ currency: 'USD', metadata: {}, settlement_amount: 999, settlement_tax: 0 }), true);
  assert.equal(accepts({ currency: 'USD', metadata: {}, settlement_amount: 990, settlement_tax: 0 }, { ...order, expectedCents: 990 }), true);
});
test('short payment or wrong tax does not satisfy the exact merchant-fee band', () => {
  assert.equal(accepts({ settlement_amount: 1050 }), false);
  assert.equal(accepts({ settlement_tax: 100 }), false);
});
test('old/untagged sessions and unrelated order or user are rejected', () => {
  assert.equal(accepts({ metadata: {} }), false);
  assert.equal(accepts({ metadata: { ...event.metadata, order_id: 'other' } }), false);
  assert.equal(accepts({ metadata: { ...event.metadata, user_id: 'other' } }), false);
});
test('wrong SKU, extra quantity, add-on or discount are rejected', () => {
  assert.equal(accepts({ product_cart: [{ product_id: 'other', quantity: 1, addons: [] }] }), false);
  assert.equal(accepts({ product_cart: [{ product_id: 'pdt_test', quantity: 2, addons: [] }] }), false);
  assert.equal(accepts({ product_cart: [{ product_id: 'pdt_test', quantity: 1, addons: [{}] }] }), false);
  assert.equal(accepts({ discount_id: 'discount' }), false);
  assert.equal(accepts({ discounts: [{}] }), false);
});
test('no special acceptance for USD charge, alternate settlement currency, or another SKU class', () => {
  assert.equal(accepts({ currency: 'USD' }), false);
  assert.equal(accepts({ settlement_currency: 'EUR' }), false);
  assert.equal(accepts({}, { ...order, productCode: 'synastry_report' }), false);
});
