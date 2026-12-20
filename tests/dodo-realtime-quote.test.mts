import assert from 'node:assert/strict';
import {test} from 'node:test';
import { REALTIME_QUOTE_POLICY, recordDodoRealtimeQuote, matchesDodoRealtimeQuote } from '../lib/dodo-realtime-quote.ts';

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
