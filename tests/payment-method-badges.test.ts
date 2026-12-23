import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync } from 'node:fs';
import { PaymentMethodBadges } from '../components/PaymentMethodBadges';
import { SUPPORTED_LANGS } from '../lib/i18n';

test('merchant-enabled payment examples have seven local brand marks and translated qualification', () => {
  for (const lang of SUPPORTED_LANGS) {
    const html = renderToStaticMarkup(React.createElement(PaymentMethodBadges, { lang }));
    for (const [file, alt] of [['visa','Visa'],['mastercard','Mastercard'],['apple-pay','Apple Pay'],['google-pay','Google Pay'],['amazon-pay','Amazon Pay'],['alipay-hk','AlipayHK'],['wechat-pay','WeChat Pay']]) {
      assert.ok(existsSync(`public/payment-methods/${file}.svg`));
      assert.ok(html.includes(`alt="${alt}"`), `${lang} ${alt}`);
    }
    assert.match(html, /payment-method-note/);
    assert.doesNotMatch(html, /PayPal|<button|<a\s/);
  }
});
