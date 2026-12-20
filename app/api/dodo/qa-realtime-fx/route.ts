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

async function isAuthorized(request: Request): Promise<boolean> {
  if (process.env.DODO_PAYMENTS_ENVIRONMENT !== 'test_mode' ||
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') !== site ||
      process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '') !== auth ||
      process.env.DODO_PAYMENTS_PRODUCT_ID !== sku ||
      new URL(request.url).origin !== site ||
      !process.env.DODO_REALTIME_FX_QA_EMAIL) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.email === process.env.DODO_REALTIME_FX_QA_EMAIL;
}

export async function GET(request: Request) {
  if (!await isAuthorized(request)) return new Response(null, { status: 404, headers: noCache });
  const html = '<!doctype html><html lang="en"><title>Realtime FX sandbox only</title>' +
    '<h1>Realtime FX sandbox only</h1><p>No card, live charge, or website order.</p>' +
    '<form method="post"><button name="country" value="DE">Probe EUR quote</button>' +
    '<button name="country" value="GB">Probe GBP quote</button></form></html>';
  return new Response(html, { headers: { ...noCache, 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== site || !await isAuthorized(request)) {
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
      return_url: site,
      metadata: { purpose: policy },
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
    return NextResponse.json({
      country,
      testHostedCheckout: link?.protocol === 'https:' && link.hostname === 'test.checkout.dodopayments.com',
      hasEmbeddedClientSecret: Boolean(session.client_secret),
      bound,
      currency: payment?.currency ?? null,
      status: payment?.status ?? null,
      totalMinor: total ?? null,
      taxMinor: tax ?? null,
      subtotalMinor: subtotal,
    }, { headers: noCache });
  } catch (error) {
    const status = typeof error === 'object' && error && 'status' in error ? error.status : null;
    return NextResponse.json({ providerStatus: typeof status === 'number' ? status : null },
      { status: 502, headers: noCache });
  }
}
