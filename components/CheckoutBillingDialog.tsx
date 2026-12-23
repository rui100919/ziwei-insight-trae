'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PaymentMethodBadges } from '@/components/PaymentMethodBadges';
import { LANG_META, type Lang } from '@/lib/i18n';
import { normalizeDodoPostalCode, requiresDodoPostalCode } from '@/lib/dodo-billing-postal';

export type CheckoutBillingFields = { country: string; postalCode: string };

const labels: Record<Lang, [string, string, string, string, string, string, string]> = {
  zh: ['付款信息', '选择账单国家或地区。付款前会显示当地币种及应付总额。', '账单国家或地区', '邮政编码', '请选择', '前往付款', '返回'],
  en: ['Billing details', 'Choose your billing country. You’ll see the total in your local currency before you pay, where supported.', 'Billing country or region', 'Postal code', 'Select a country or region', 'Continue to payment', 'Go back'],
  es: ['Datos de facturación', 'Elige tu país de facturación. Antes de pagar verás el total en la moneda local, si está disponible.', 'País o región de facturación', 'Código postal', 'Selecciona un país o región', 'Continuar al pago', 'Volver'],
  fr: ['Informations de facturation', 'Sélectionnez votre pays de facturation. Le total s’affichera dans la devise locale, si disponible, avant le paiement.', 'Pays ou région de facturation', 'Code postal', 'Choisir un pays ou une région', 'Continuer vers le paiement', 'Retour'],
  de: ['Rechnungsdaten', 'Wähle dein Rechnungsland. Vor der Zahlung siehst du den Gesamtbetrag in der Landeswährung, sofern verfügbar.', 'Rechnungsland oder -region', 'Postleitzahl', 'Land oder Region wählen', 'Weiter zur Zahlung', 'Zurück'],
  ja: ['請求情報', '請求先の国・地域を選択してください。対応している場合は、お支払い前に現地通貨で合計額が表示されます。', '請求先の国・地域', '郵便番号', '国・地域を選択', '支払いへ進む', '戻る'],
  ko: ['결제 정보', '청구 국가를 선택하세요. 지원되는 경우 결제 전에 현지 통화로 총액을 확인할 수 있습니다.', '청구 국가 또는 지역', '우편번호', '국가 또는 지역 선택', '결제 계속하기', '돌아가기'],
};
export const pendingCheckoutMessage: Record<Lang, string> = {
  zh: '这张命盘还有一笔付款在处理中。请先查看刚才打开的付款页；如果你没有付款，请稍后重试。',
  en: 'There’s already a checkout for this chart. Check the payment page you opened, or try again later if you didn’t pay.',
  es: 'Ya hay un pago iniciado para esta carta. Revisa la página de pago que abriste o inténtalo más tarde si no pagaste.',
  fr: 'Un paiement est déjà en cours pour cette carte. Vérifiez la page de paiement ouverte ou réessayez plus tard si vous n’avez pas payé.',
  de: 'Für dieses Horoskop wurde bereits eine Zahlung gestartet. Prüfe die geöffnete Zahlungsseite oder versuche es später erneut, falls du nicht bezahlt hast.',
  ja: 'この命盤のお支払い手続きが既に開始されています。先ほどの支払い画面を確認するか、未払いの場合は後ほどお試しください。',
  ko: '이 명반의 결제가 이미 시작되었습니다. 열어 둔 결제 페이지를 확인하거나 결제하지 않았다면 잠시 후 다시 시도하세요.',
};
const regions = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');

export function CheckoutBillingDialog({ lang, busy, error, onClose, onContinue }: {
  lang: Lang; busy: boolean; error?: string; onClose: () => void; onContinue: (billing: CheckoutBillingFields) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [country, setCountry] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const normalizedPostalCode = normalizeDodoPostalCode(country, postalCode);
  const [title, intro, countryLabel, postalLabel, choose, send, back] = labels[lang];
  const options = useMemo(() => {
    const display = new Intl.DisplayNames(LANG_META[lang].locale, { type: 'region' });
    const collator = new Intl.Collator(LANG_META[lang].locale);
    return regions.map(code => ({ code, name: display.of(code) ?? code })).sort((a, b) => collator.compare(a.name, b.name));
  }, [lang]);

  useEffect(() => {
    ref.current?.showModal();
    try {
      // Suggest a country only if the browser declares a region; the user can always correct it.
      const region = new Intl.Locale(navigator.language).region;
      if (region && regions.includes(region)) setCountry(region);
    } catch { /* Leave country unselected. */ }
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="billing-title" className="w-[min(92vw,28rem)] rounded-lg border border-[#786143] bg-[#171523] p-6 text-[#f4eee1] shadow-2xl backdrop:bg-black/70"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <h2 id="billing-title" className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed">{intro}</p>
      <form className="mt-4 grid gap-4" onSubmit={event => {
        event.preventDefault();
        if (!busy && normalizedPostalCode !== null) onContinue({ country, postalCode: normalizedPostalCode });
      }}>
        <label className="grid gap-1 text-sm">
          {countryLabel}
          <select required autoComplete="billing country" value={country} disabled={busy} onChange={event => { setCountry(event.target.value); setPostalCode(''); }}
            className="rounded border border-[#786143] bg-[#1f1c2d] p-2">
            <option value="">{choose}</option>
            {options.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        {requiresDodoPostalCode(country) && <label className="grid gap-1 text-sm">
          {postalLabel}
          <input required maxLength={16} autoComplete="billing postal-code" value={postalCode} disabled={busy}
            onChange={event => setPostalCode(event.target.value)} className="rounded border border-[#786143] bg-[#1f1c2d] p-2" />
        </label>}
        {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className="px-2 text-sm underline">{back}</button>
          <button type="submit" className="btn" disabled={busy || normalizedPostalCode === null} aria-busy={busy}>{send}</button>
        </div>
      </form>
      <PaymentMethodBadges lang={lang} />
    </dialog>
  );
}
