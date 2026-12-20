import assert from 'node:assert/strict';
import {test} from 'node:test';
import {registerHooks} from 'node:module';

const path = new URL('../app/api/dodo/qa-realtime-fx/route.ts', import.meta.url).href;
const mocked = {
  'next/server': 'export const NextResponse = Response;',
  '@/lib/supabase/server': 'export const createClient = async () => globalThis.probeAuth;',
  '@/lib/dodo': 'export const getDodo = () => globalThis.probeDodo;',
};
registerHooks({resolve(name, ctx, next) {
  if (ctx.parentURL === path && Object.hasOwn(mocked,name)) {
    return {url:'data:text/javascript,'+encodeURIComponent(mocked[name]),shortCircuit:true};
  }
  return next(name,ctx);
}});
const {GET, POST} = await import(path);
const preview = 'https://web-preview-93c05fea.up.railway.app';
const href = preview + '/api/dodo/qa-realtime-fx';
const env = {
  DODO_PAYMENTS_ENVIRONMENT:'test_mode',
  NEXT_PUBLIC_SITE_URL:preview,
  NEXT_PUBLIC_SUPABASE_URL:'https://wfyihwjmpwpzzkrlisvv.supabase.co',
  DODO_PAYMENTS_PRODUCT_ID:'pdt_0NuDF1N7gUwJaqM2gOuw8',
  DODO_REALTIME_FX_QA_EMAIL:'test@example.com',
};
Object.assign(process.env,env);
let actor = env.DODO_REALTIME_FX_QA_EMAIL;
let count = 0;
let last;
globalThis.probeAuth = {auth:{getUser:async()=>({data:{user:{email:actor}}})}};
globalThis.probeDodo = {
  checkoutSessions:{
    create:async arg=>{
      count++;
      last=arg;
      return {
        session_id:'cks_fake',
        payment_id:'pay_fake',
        checkout_url:'https://test.checkout.dodopayments.com/session/cks_fake',
        client_secret:'must-not-be-returned',
      };
    },
    retrieve:async()=>({id:'cks_fake',payment_id:'pay_fake'}),
  },
  payments:{retrieve:async()=>({
    payment_id:'pay_fake',checkout_session_id:'cks_fake',
    currency:last.billing_address.country==='GB'?'GBP':'EUR',
    tax:178,total_amount:1115,status:'requires_payment_method',
  })},
};
const post = (country='DE',origin=preview) => new Request(href,{
  method:'POST',headers:{origin},body:new URLSearchParams({country}),
});

test('blocked outside preview, for different user, or cross origin; no provider call', async () => {
  const was=count;
  for(const [name,value] of Object.entries({
    DODO_PAYMENTS_ENVIRONMENT:'live_mode',
    NEXT_PUBLIC_SITE_URL:'https://ziwei-insight.com',
    NEXT_PUBLIC_SUPABASE_URL:'https://example.com',
    DODO_PAYMENTS_PRODUCT_ID:'pdt_wrong',
    DODO_REALTIME_FX_QA_EMAIL:'',
  })) {
    process.env[name]=value;
    assert.equal((await GET(new Request(href))).status,404);
    process.env[name]=env[name];
  }
  actor='other@example.com';
  assert.equal((await POST(post())).status,404);
  actor=env.DODO_REALTIME_FX_QA_EMAIL;
  assert.equal((await POST(post('DE','https://other.example.com'))).status,404);
  assert.equal((await POST(post('US'))).status,400);
  assert.equal(count,was);
});
test('EU and UK create only unpaid sandbox intent; retain automatic FX, never expose identifiers or secret', async () => {
  for(const [country,zipcode,code] of [['DE','10115','EUR'],['GB','SW1A 1AA','GBP']]) {
    const resp=await POST(post(country));
    assert.equal(resp.status,200);
    const j=await resp.json();
    assert.deepEqual(last.billing_address,{country,zipcode});
    assert.equal(last.confirm,true);
    assert.equal(last.minimal_address,true);
    assert.equal(last.billing_currency,undefined);
    assert.equal(last.payment_method_id,undefined);
    assert.equal(last.customer.customer_id,undefined);
    assert.equal(j.currency,code);
    assert.equal(j.status,'requires_payment_method');
    assert.equal(j.bound,true);
    assert.equal(j.subtotalMinor,937);
    assert.equal(j.hasEmbeddedClientSecret,true);
    assert.doesNotMatch(JSON.stringify(j),/must-not-be-returned|pay_fake|cks_fake/);
  }
});
