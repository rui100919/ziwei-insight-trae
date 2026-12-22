import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDodoPostalCode, requiresDodoPostalCode } from '../lib/dodo-billing-postal';

test('tested no-postal billing countries send an explicit empty ZIP, never a stale ZIP', () => {
  for (const country of ['HK', 'AE']) {
    assert.equal(requiresDodoPostalCode(country), false);
    assert.equal(normalizeDodoPostalCode(country, undefined), '');
    assert.equal(normalizeDodoPostalCode(country, '98101'), '');
  }
});

test('ordinary countries still require a valid ZIP', () => {
  assert.equal(requiresDodoPostalCode('DE'), true);
  assert.equal(normalizeDodoPostalCode('DE', ''), null);
  assert.equal(normalizeDodoPostalCode('US', undefined), null);
  assert.equal(normalizeDodoPostalCode('GB', '  SW1A 1AA  '), 'SW1A 1AA');
  assert.equal(normalizeDodoPostalCode('MY', '50000'), '50000');
  assert.equal(normalizeDodoPostalCode('KR', '04524'), '04524');
  assert.equal(normalizeDodoPostalCode('US', 'abc!'), null);
  assert.equal(normalizeDodoPostalCode('', ''), null);
  assert.equal(normalizeDodoPostalCode('hk', ''), null);
});
