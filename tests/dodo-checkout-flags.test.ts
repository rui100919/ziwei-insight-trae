import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dodoCheckoutFlags } from '../lib/dodo-checkout-flags';

test('automatic local currency opts out of manual currency selection, not country selection', () => {
  assert.deepEqual(dodoCheckoutFlags({ automaticCurrencyOnly: true, merchantPaysFx: false }), { allow_currency_selection: false });
});

test('checkout currency selection control is independent of fee and discount policy', () => {
  assert.equal(dodoCheckoutFlags({ automaticCurrencyOnly: false, merchantPaysFx: false }), undefined);
  assert.deepEqual(dodoCheckoutFlags({ automaticCurrencyOnly: false, merchantPaysFx: true }), { allow_discount_code: false });
  assert.deepEqual(dodoCheckoutFlags({ automaticCurrencyOnly: true, merchantPaysFx: true }), { allow_currency_selection: false, allow_discount_code: false });
});
