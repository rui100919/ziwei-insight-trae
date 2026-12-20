import assert from 'node:assert/strict';
import {test} from 'node:test';
import {registerHooks} from 'node:module';

const preview = 'https://web-preview-93c05fea.up.railway.app';
const SERVICE = new URL('../lib/dodo.ts', import.meta.url).href;
const entries = new Map([
  ['dodopayments', 'export default class Dodo { constructor() { return globalThis.testDodo; } }'],
  ['@/lib/supabase/admin','export function createAdmin() { return globalThis.testAdmin; }'],
]);
registerHooks({
  resolve(name, context, next) {
    if (context.parentURL === SERVICE && entries.has(name)) {
      return {url:'data:text/javascript,' + encodeURIComponent(entries.get(name)),shortCircuit:true};
    }
    if (context.parentURL === SERVICE && name.startsWith('./dodo-')) {
      return next(name + '.ts', context);
    }
    return next(name,context);
  },
});

const {createDodoCheckout, fulfillDodoPayment} = await import(SERVICE);
const rows = new Map();
const granted = new Set();
const sessions = new Map();
const pending = new Map();
const rpcs = [];
process.env.DODO_PAYMENTS_ENVIRONMENT = 'test_mode';
process.env.NEXT_PUBLIC_SITE_URL = preview;
process.env.DODO_PAYMENTS_API_KEY = 'synthetic-testing-do-not-use';
process.env.DODO_FIXED_FX_QA_EMAIL = 'qa@example.com';
process.env.DODO_PAYMENTS_PRODUCT_ID = 'pdt_existing_test_product';
process.env.DODO_FX_FEES_INCLUSIVE = 'true';

globalThis.testDodo = {checkoutSessions: {
  create: async request => {
    const id = 'cks_' + request.metadata.order_id;
    pending.set(id, request);
    return {session_id:id, checkout_url:'https://test.checkout.dodopayments.com/session/' + id};
  },
  retrieve: async id => sessions.get(id),
}};
globalThis.testAdmin = {
  from: (table) => {
    assert.equal(table,'orders');
    return {select: () => ({eq: (key, id) => {
      assert.equal(key,'checkout_session_id');
      return { maybeSingle: async () => ({data:rows.get(id),error:null}) };
    }})};
  },
  rpc: async (name,p) => {
    assert.equal(name,'fulfill_checkout');
    const row = [...rows.values()].find(o => o.id === p.p_order_id);
    assert.equal(p.p_amount_total, row.amount);
    assert.equal(row.status, 'pending');
    row.status = 'paid';
    granted.add(row.chart_id);
    rpcs.push(p);
    return {error:null};
  },
};

async function placeOrder(id, email = 'qa@example.com') {
  const {sessionId} = await createDodoCheckout({orderId:id,userId:'qa',email,siteUrl:preview});
  rows.set(sessionId,{
    id, user_id:'qa', chart_id:'chart_' + id, status:'pending',
    product_code:'full_report', payment_provider:'dodo',currency:'USD',amount:9.99,
  });
  return sessionId;
}
function payment(id, currency, total, tax, settlementCurrency = currency, settlementTotal = total, settlementTax = tax) {
  const payment_id = 'pay_' + id;
  const request = pending.get(id);
  sessions.set(id,{id, payment_id, payment_status:'succeeded'});
  return {
    payment_id, status:'succeeded', checkout_session_id:id,
    metadata:request.metadata, product_cart:[{...request.product_cart[0],addons:[]}],
    currency, total_amount:total, tax,
    settlement_currency:settlementCurrency, settlement_amount:settlementTotal, settlement_tax:settlementTax,
    discount_id:null, discounts:null,
  };
}

test('website checkout to delivery: EUR and GBP, purchase only the intended chart, duplicate is harmless', async () => {
  const eur = await placeOrder('eur');
  const gbp = await placeOrder('gbp');
  const euro = payment(eur,'EUR',1115,178);
  const pound = payment(gbp,'GBP',959,160);
  assert.equal(pending.get(eur).feature_flags.allow_currency_selection,false);
  assert.equal('billing_currency' in pending.get(eur), false);
  assert.equal((await fulfillDodoPayment(euro)).alreadyPaid,false);
  assert.deepEqual([...granted],['chart_eur']);
  assert.equal((await fulfillDodoPayment(euro)).alreadyPaid,true);
  assert.equal((await fulfillDodoPayment(pound)).alreadyPaid,false);
  assert.deepEqual([...granted],['chart_eur','chart_gbp']);
  assert.equal(rpcs.length,2);
});
test('correct event currency alone does not deliver a mismatched order or price', async () => {
  const link = await placeOrder('bad_eur');
  const evt = payment(link,'EUR',1114,178);
  await assert.rejects(fulfillDodoPayment(evt),/DODO_SANDBOX_LOCAL_AMOUNT_MISMATCH/);
  await assert.rejects(fulfillDodoPayment(evt,'other'),/DODO_ORDER_MISMATCH/);
  assert.equal(granted.has('chart_bad_eur'),false);
});
test('existing preview checkout and KRW route still unlock at the previously verified USD settlement', async () => {
  const link = await placeOrder('regular','other@example.com');
  assert.equal(pending.get(link).product_cart[0].product_id,'pdt_existing_test_product');
  await fulfillDodoPayment(payment(link,'KRW',14775,1343,'USD',1057,96));
  assert.equal(granted.has('chart_regular'),true);
});
