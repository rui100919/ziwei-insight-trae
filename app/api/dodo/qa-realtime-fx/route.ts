import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getDodo } from '@/lib/dodo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const site = 'https://web-preview-93c05fea.up.railway.app';
const auth = 'https://wfyihwjmpwpzzkrlisvv.supabase.co';
const sku = 'pdt_0NuDF1N7gUwJaqM2gOuw8'; // Original dynamic-FX preview SKU, not the fixed-price fixture.
const choices = { DE: '10115', GB: 'SW1A 1AA' } as const;
const policy = 'qa_realtime_fx_no_charge_v1';
const noCache = { 'Cache-Control': 'no-store, private', 'X-Robots-Tag': 'noindex' };

async function isAuthorized(): Promise<boolean> {
  if (process.env.DODO_PAYMENTS_ENVIRONMENT !== 'test_mode' ||
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') !== site ||
      process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '') !== auth ||
      process.env.DODO_PAYMENTS_PRODUCT_ID !== sku ||
      !process.env.DODO_REALTIME_FX_QA_EMAIL) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.email === process.env.DODO_REALTIME_FX_QA_EMAIL;
}

function safeHtml(data: Record<string, unknown>, link?: URL): Response {
  const escape = (value: string) => value.replace(/[&<>"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[ch]!);
  const box = '<!doctype html><html lang="en"><title>Realtime FX sandbox only</title><h1>Realtime FX sandbox only</h1><pre>' +
    escape(JSON.stringify(data, null, 2)) + '</pre>';
  const next = link ? '<a href="' + escape(link.href) + '">Open Dodo test checkout</a>' :
    '<a href="/api/dodo/qa-realtime-fx">Back to sandbox cases</a>';
  return new Response(box + next + '</html>', {
    headers: { ...noCache, 'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'" },
  });
}

export async function GET(request: Request) {
  if (!await isAuthorized()) return new Response(null, { status: 404, headers: noCache });
  const query = new URL(request.url).searchParams;
  if (query.get('phase') === 'test-return') {
    const id = query.get('payment_id');
    if (!id || !/^pay_[A-Za-z0-9]+$/.test(id)) {
      return NextResponse.json({ error: 'MISSING_TEST_PAYMENT' }, { status: 400, headers: noCache });
    }
    try {
      const who = (await (await createClient()).auth.getUser()).data.user;
      const dodo = getDodo();
      const payment = await dodo.payments.retrieve(id);
      if (!who || payment.metadata?.purpose !== policy || payment.metadata?.qa_user !== who.id ||
          !payment.checkout_session_id || payment.payment_id !== id) {
        return new Response(null, { status: 404, headers: noCache });
      }
      const session = await dodo.checkoutSessions.retrieve(payment.checkout_session_id);
      return safeHtml({
        phase: 'after',
        paymentId: payment.payment_id,
        sessionId: payment.checkout_session_id,
        bound: session.id === payment.checkout_session_id && session.payment_id === payment.payment_id,
        currency: payment.currency,
        status: payment.status,
        totalMinor: payment.total_amount,
        taxMinor: payment.tax ?? null,
        returnedCartMatches: payment.product_cart?.length === 1 &&
          payment.product_cart[0].product_id === sku && payment.product_cart[0].quantity === 1,
      });
    } catch {
      return NextResponse.json({ error: 'TEST_PAYMENT_QUERY_FAILED' }, { status: 502, headers: noCache });
    }
  }
  const html = '<!doctype html><html lang="en"><title>Realtime FX sandbox only</title>' +
    '<h1>Realtime FX sandbox only</h1><p>No card, live charge, or website order.</p>' +
    '<form method="post"><button name="country" value="DE">Probe EUR quote</button>' +
    '<button name="country" value="GB">Probe GBP quote</button></form></html>';
  return new Response(html, { headers: { ...noCache, 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== site || !await isAuthorized()) {
    return new Response(null, { status: 404, headers: noCache });
  }
  const fields = await request.formData();
  const country = fields.get('country');
  if (country !== 'DE' && country !== 'GB') {
    return NextResponse.json({ error: 'INVALID_CASE' }, { status: 400, headers: noCache });
  }

  try {
    // A new synthetic customer; no payment method, existing customer ID or charge.
    const dodo = getDodo();
    const who = (await (await createClient()).auth.getUser()).data.user;
    if (!who) return new Response(null, { status: 404, headers: noCache });
    const session = await dodo.checkoutSessions.create({
      confirm: true,
      minimal_address: true,
      billing_address: { country, zipcode: choices[country] },
      customer: { email: 'ziwei-realtime-quote@example.com', name: 'Sandbox QA' },
      product_cart: [{ product_id: sku, quantity: 1 }],
      feature_flags: {
        allow_currency_selection: false,
        allow_discount_code: false,
        allow_editing_addons: false,
        allow_customer_editing_country: false,
        allow_customer_editing_zipcode: false,
      },
      return_url: site + '/api/dodo/qa-realtime-fx?phase=test-return',
      metadata: { purpose: policy, qa_user: who.id },
    });
    const payment = session.payment_id ? await dodo.payments.retrieve(session.payment_id) : null;
    const sessionStatus = await dodo.checkoutSessions.retrieve(session.session_id);
    const bound = Boolean(payment &&
      payment.checkout_session_id === session.session_id &&
      payment.payment_id === sessionStatus.payment_id &&
      sessionStatus.id === session.session_id);
    const total = payment?.total_amount;
    const tax = payment?.tax;
    const subtotal = typeof total === 'number' && typeof tax === 'number' &&
      Number.isSafeInteger(total) && Number.isSafeInteger(tax) && tax >= 0 && total > tax
      ? total - tax : null;
    const link = session.checkout_url ? new URL(session.checkout_url) : null;
    const testHostedCheckout = !!link && link.protocol === 'https:' && link.hostname === 'test.checkout.dodopayments.com' &&
      !link.username && !link.password && !link.port;
    const data = {
      phase: 'before',
      country,
      testHostedCheckout,
      hostedPathType: testHostedCheckout ? link?.pathname.split('/')[1] : null,
      paymentId: payment?.payment_id ?? null,
      sessionId: session.session_id,
      hasEmbeddedClientSecret: Boolean(session.client_secret),
      bound,
      currency: payment?.currency ?? null,
      status: payment?.status ?? null,
      totalMinor: total ?? null,
      taxMinor: tax ?? null,
      subtotalMinor: subtotal,
    };
    if (request.headers.get('accept')?.includes('text/html')) {
      return safeHtml(data, testHostedCheckout && bound && payment?.status === 'requires_payment_method' ? link! : undefined);
    }
    return NextResponse.json(data, { headers: noCache });
  } catch (error) {
    const status = typeof error === 'object' && error && 'status' in error ? error.status : null;
    return NextResponse.json({ providerStatus: typeof status === 'number' ? status : null },
      { status: 502, headers: noCache });
  }
}
