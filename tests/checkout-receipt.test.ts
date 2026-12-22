import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatChargedTotal } from '../lib/checkout-receipt';

test('account order history shows the charged amount, including provider tax and correct minor units', () => {
  assert.equal(formatChargedTotal({chargeCurrency:'EUR',chargeTotalMinor:1115},'en-US'), 'EUR\u00a011.15');
  assert.equal(formatChargedTotal({chargeCurrency:'GBP',chargeTotalMinor:938},'en-US'), 'GBP\u00a09.38');
  assert.equal(formatChargedTotal({chargeCurrency:'KRW',chargeTotalMinor:16050},'en-US'), 'KRW\u00a016,050');
  assert.equal(formatChargedTotal(null,'en-US'), null);
  assert.equal(formatChargedTotal({chargeCurrency:'EUR',chargeTotalMinor:-1},'en-US'), null);
});
