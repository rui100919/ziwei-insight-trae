import React from 'react';
import type { Lang } from '@/lib/i18n';

// These are merchant-enabled examples, not a per-customer availability API.
const marks = [
  ['visa', 'Visa'], ['mastercard', 'Mastercard'], ['apple-pay', 'Apple Pay'],
  ['google-pay', 'Google Pay'], ['amazon-pay', 'Amazon Pay'],
  ['alipay-hk', 'AlipayHK'], ['wechat-pay', 'WeChat Pay'],
] as const;

const copy: Record<Lang, [string, string]> = {
  zh: ['常用付款方式', '具体可用方式以付款页为准，取决于账单地区、币种及设备。'],
  en: ['Popular payment methods', 'Available options depend on your billing country, currency and device.'],
  es: ['Métodos de pago habituales', 'Las opciones disponibles dependen de tu país de facturación, moneda y dispositivo.'],
  fr: ['Moyens de paiement courants', 'Les options disponibles dépendent du pays de facturation, de la devise et de votre appareil.'],
  de: ['Gängige Zahlungsmethoden', 'Verfügbare Optionen hängen von Rechnungsland, Währung und Gerät ab.'],
  ja: ['主なお支払い方法', 'ご利用可能な方法は請求先の国・地域、通貨、端末によって異なります。'],
  ko: ['주요 결제 수단', '이용 가능한 수단은 청구 국가, 통화 및 기기에 따라 달라집니다.'],
};

export function PaymentMethodBadges({ lang }: { lang: Lang }) {
  const [title, note] = copy[lang];
  return (
    <div className="payment-method-badges" data-testid="payment-method-badges" role="group" aria-label={title}>
      <div className="payment-method-label">{title}</div>
      <div className="payment-method-marks">
        {marks.map(([file, name]) => (
          <div className="payment-method-mark" key={file}>
            <img src={`/payment-methods/${file}.svg`} alt={name} title={name} width={48} height={30} />
            <span aria-hidden="true">{name}</span>
          </div>
        ))}
      </div>
      <div className="payment-method-note">{note}</div>
    </div>
  );
}
