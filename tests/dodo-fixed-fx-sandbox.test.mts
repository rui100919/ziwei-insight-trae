import assert from 'node:assert/strict';
import {test} from 'node:test';
import { QA_LOCAL_FX, localFxFixtureSku, matchesLocalFxFixture } from '../lib/dodo-fixed-fx-sandbox.ts';

const preview = 'https://web-preview-93c05fea.up.railway.app';
const sku = localFxFixtureSku('test_mode', preview);
const order = { id:'order', userId:'qa', checkoutId:'cks_qa', product:'full_report', currency:'USD', cents:999 };
const session = { id:order.checkoutId, payment_id:'pay_qa', payment_status:'succeeded' };
// Customer and settlement cents observed on the dedicated sandbox SKU;
// order and session identities below are synthetic, not replayed signed events.
const eur = {
  payment_id:'pay_qa', status:'succeeded', checkout_session_id:order.checkoutId,
  currency:'EUR', total_amount:1115, tax:178, settlement_currency:'EUR', settlement_amount:1115, settlement_tax:178,
  metadata:{ fx_fee_policy:QA_LOCAL_FX, order_id:order.id, user_id:order.userId, product_code:order.product },
  product_cart:[{product_id:sku, quantity:1, addons:[]}],
  discount_id:null as string | null, discounts:null,
};
const gbp = {...eur, currency:'GBP', total_amount:959, tax:160, settlement_currency:'GBP', settlement_amount:959, settlement_tax:160};
const check = (event = eur, o = order, s = session, env = 'test_mode', host = preview) =>
  matchesLocalFxFixture(event, o, s, env, host);

test('accepts matched EUR and GBP settlements at the exact sandbox prices', () => {
  assert.equal(check(eur), true);
  assert.equal(check(gbp), true);
});
test('does not confuse dynamic FX, post-tax gross and the expected local price', () => {
  assert.equal(check({...gbp, total_amount:938, settlement_amount:938, tax:156, settlement_tax:156}), false);
  assert.equal(check({...eur, total_amount:1114, settlement_amount:1114}), false);
  assert.equal(check({...eur, tax:0, settlement_tax:0}), false);
  assert.equal(check({...eur, tax:-1, settlement_tax:-1}), false);
  assert.equal(check({...eur, settlement_currency:'USD'}), false);
  assert.equal(check({...eur, settlement_tax:177}), false);
});
test('does not accept another session, payment, SKU, order, user or product', () => {
  assert.equal(check(eur, order, {...session,id:'cks_other'}), false);
  assert.equal(check(eur, order, {...session,payment_id:'pay_other'}), false);
  assert.equal(check({...eur, status:'processing'}), false);
  assert.equal(check({...eur, checkout_session_id:'cks_other'}), false);
  assert.equal(check({...eur, metadata:{...eur.metadata,user_id:'other'}}), false);
  assert.equal(check({...eur, metadata:{...eur.metadata,order_id:'other'}}), false);
  assert.equal(check({...eur, product_cart:[{product_id:'other',quantity:1,addons:[]}]}), false);
  assert.equal(check({...eur, product_cart:[{product_id:sku,quantity:2,addons:[]}]}), false);
  assert.equal(check(eur, {...order, cents:990}), false);
  assert.equal(check(eur, {...order, product:'synastry_report'}), false);
  assert.equal(check({...eur, discount_id:'discount'}), false);
});
test('cannot be enabled on production even if the fixture flag is present', () => {
  assert.equal(check(eur, order, session, 'live_mode'), false);
  assert.equal(check(eur, order, session, 'test_mode', 'https://ziwei-insight.com'), false);
  assert.throws(() => localFxFixtureSku('live_mode', preview));
});
