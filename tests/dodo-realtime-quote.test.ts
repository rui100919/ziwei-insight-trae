import assert from 'node:assert/strict';
import {test} from 'node:test';
import { canExpireRealtimeCheckout, REALTIME_QUOTE_POLICY, recordDodoRealtimeQuote, matchesDodoRealtimeQuote } from '../lib/dodo-realtime-quote';

const order = {id:'o',userId:'u',productId:'pdt_sandbox',productCode:'full_report',cents:999,currency:'USD'};
const fixtures = [{currency:'EUR',total_amount:1115,tax:178},{currency:'GBP',total_amount:938,tax:156}];
function sample(price = fixtures[0]) {
  const p = {payment_id:'pay_qa',checkout_session_id:'cks_qa',status:'requires_payment_method',
    ...price, discount_id:null as string|null, discounts:null,
    product_cart:[{product_id:order.productId,quantity:1}],
    metadata:{fx_fee_policy:REALTIME_QUOTE_POLICY,order_id:order.id,user_id:order.userId,product_code:order.productCode}};
  const s = {id:p.checkout_session_id,payment_id:p.payment_id,payment_status:p.status};
  const quote = recordDodoRealtimeQuote(order,s,p);
  assert.ok(quote);
  return {p,s,quote,paid:{...p,status:'succeeded'},done:{...s,payment_status:'succeeded'}};
}
test('quoted EUR and GBP observed in sandbox accept only the exact corresponding payment', () => {
  for(const price of fixtures) {
    const {quote,paid,done}=sample(price);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,paid),true);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,total_amount:paid.total_amount-1}),false);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,tax:paid.tax+1}),false);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,currency:'USD'}),false);
  }
});
test('refuses after-the-fact recording, provider mismatches, wrong orders, and refunded results', () => {
  const {quote,p,s,paid,done}=sample();
  assert.equal(recordDodoRealtimeQuote(order,done,paid),null);
  assert.equal(recordDodoRealtimeQuote(order,s,{...p,discount_id:'d'}),null);
  assert.equal(recordDodoRealtimeQuote(order,s,{...p,checkout_session_id:'cks_other'}),null);
  assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,payment_id:'pay_other'}),false);
  assert.equal(matchesDodoRealtimeQuote(order,quote,{...done,payment_status:'processing'},paid),false);
  assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,metadata:{...paid.metadata,user_id:'impostor'}}),false);
  assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,product_cart:[{product_id:order.productId,quantity:2}]}),false);
  assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,refund_status:'full'}),false);
  assert.equal(matchesDodoRealtimeQuote({...order,cents:990},quote,done,paid),false);
});

test('USD fallback and zero-decimal quotes stay in the exact provider minor units', () => {
  for (const price of [{currency:'USD',total_amount:999,tax:0}, {currency:'KRW',total_amount:16050,tax:1500}]) {
    const {quote, paid, done, p, s} = sample(price);
    assert.equal(quote.chargeTotalMinor, price.total_amount);
    assert.ok(recordDodoRealtimeQuote(order,s,{...p,discount_id:undefined,discount_ids:[]}));
    assert.equal(recordDodoRealtimeQuote(order,s,{...p,discount_ids:['dis_example']}),null);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,refund_status:'partial'}),true);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,refund_status:'full'}),false);
    assert.equal(matchesDodoRealtimeQuote(order,quote,done,{...paid,metadata:null}),false);
  }
});

test('retry never expires a fresh, processing, succeeded or mismatched payment', () => {
  const {quote,p,s,done,paid}=sample();
  const now = Date.parse('2026-12-20T09:00:00Z');
  const created_at = '2026-12-20T08:39:00Z';
  assert.equal(canExpireRealtimeCheckout(now, quote, {...s,created_at}, p),true);
  assert.equal(canExpireRealtimeCheckout(now, quote, {...s,created_at:'2026-12-20T08:46:00Z'}, p),false);
  assert.equal(canExpireRealtimeCheckout(now, quote, {...done,created_at}, paid),false);
  assert.equal(canExpireRealtimeCheckout(now, quote, {...s,created_at,payment_status:'processing'}, {...p,status:'processing'}),false);
  assert.equal(canExpireRealtimeCheckout(now, quote, {...s,created_at,id:'cks_other'}, p),false);
});
