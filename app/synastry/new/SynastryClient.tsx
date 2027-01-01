'use client';
import {record as recordEntry} from '@/lib/entry-events';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CityPicker } from '@/components/CityPicker';
import { Starfield } from '@/components/oriental/Starfield';
import { useLang } from '@/components/LangProvider';
import { PaymentMethodBadges } from '@/components/PaymentMethodBadges';
import { CheckoutBillingDialog, type CheckoutBillingFields } from '@/components/CheckoutBillingDialog';
import { cityName, type City } from '@/lib/cities';
import type { Lang } from '@/lib/i18n';
import { SYNASTRY_UI, type FormStrings } from '@/lib/synastry/ui-strings';
import { trackEvent, E } from '@/lib/analytics';

/**
 * 合盘表单：两张出生记录卡 + 免费预览 + 付费解锁。
 *
 * 接口契约：
 * - POST /api/synastry/preview → 免费部分（区间、单维、两条建议）
 * - POST /api/synastry/full    → 需要登录 + 权益；时辰未知返回 TIME_UNKNOWN
 * - POST /api/dodo/checkout    → 合盘 SKU 的托管支付
 * 表单草稿写 sessionStorage，登录/支付回跳后可以原样恢复。
 */

const DRAFT_KEY = 'synastry-draft-v1';

type Person = {
  gender: 'male' | 'female';
  birthDate: string;
  birthTime: string;
  timeKnown: boolean;
  birthPlace: string;
  timezone: string;
  /** 只有从城市下拉里选择后才会有值；手动改文字会清空。 */
  longitude: string;
};

type Draft = { a: Person; b: Person; pairLabel: string };

/** 与 lib/engine.ts 的 ChartInput 对齐（不在客户端 import 该模块，避免打包排盘引擎）。 */
type BirthPayload = {
  birthDate: string;
  birthTime: string;
  timeKnown: boolean;
  birthPlace: string;
  timezone: string;
  longitude: number | null;
  gender: 'male' | 'female';
};

type Preview = {
  bandLabel: string;
  summary: string;
  oneDimension: { key: string; heading: string; body: string };
  advice: string[];
  disclaimer: string;
  partial: boolean;
};

type Pay = {
  isDemo: boolean;
  paymentsEnabled: boolean;
  provider?: string;
  loggedIn: boolean;
  unlocked: boolean;
  synastryUnlocked?: boolean;
};

const EMPTY: Person = {
  gender: 'male',
  birthDate: '',
  birthTime: '12:00',
  timeKnown: true,
  birthPlace: '',
  timezone: '',
  longitude: '',
};

function isComplete(p: Person): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(p.birthDate) && Boolean(p.birthPlace.trim()) && Boolean(p.timezone.trim());
}

function toPayload(p: Person): BirthPayload {
  return {
    birthDate: p.birthDate,
    birthTime: p.timeKnown ? (p.birthTime || '12:00') : '12:00',
    timeKnown: p.timeKnown,
    birthPlace: p.birthPlace.trim(),
    timezone: p.timezone.trim(),
    longitude: p.longitude === '' ? null : Number(p.longitude),
    gender: p.gender,
  };
}

function readDraft(): Draft | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft> | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.a || !parsed.b) return null;
    return {
      a: { ...EMPTY, ...parsed.a, gender: parsed.a.gender === 'female' ? 'female' : 'male' },
      b: { ...EMPTY, ...parsed.b, gender: parsed.b.gender === 'female' ? 'female' : 'male' },
      pairLabel: typeof parsed.pairLabel === 'string' ? parsed.pairLabel : '',
    };
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft) {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 隐私模式下写不进去也不影响当前流程。
  }
}

function clearDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // 忽略。
  }
}

/** 一张出生记录卡：日期、时间 + 时辰未知、出生地、性别，高级项可折叠。 */
function PersonCard({
  ui,
  lang,
  title,
  person,
  onChange,
}: {
  ui: FormStrings;
  lang: Lang;
  title: string;
  person: Person;
  onChange: (next: Person) => void;
}) {
  const [advanced, setAdvanced] = useState(false);
  /** CityPicker 选中后会同时回调 onSelect 与 onChange，用它跳过紧接着的那次「手动输入」清空逻辑。 */
  const picked = useRef(false);

  function pickCity(city: City) {
    picked.current = true;
    onChange({
      ...person,
      birthPlace: cityName(city, lang),
      timezone: city.tz,
      longitude: String(city.lon),
    });
  }

  function changePlace(value: string) {
    if (picked.current) {
      picked.current = false;
      return;
    }
    // 手动改文字后，之前的城市坐标不再可信，清掉经度；时区保留，便于用户微调。
    onChange({ ...person, birthPlace: value, longitude: '' });
  }

  return (
    <div className="sheet">
      <div className="sheet-head">
        <div>
          <h2 className="sheet-title">{title}</h2>
          <p className="sheet-sub">Birth Record</p>
        </div>
        <span className="seal" aria-hidden="true">{title}</span>
      </div>

      <div className="row">
        <span className="fl">{ui.birthPlace}</span>
        <div>
          <CityPicker
            lang={lang}
            value={person.birthPlace}
            onChange={changePlace}
            onSelect={pickCity}
            sheet
          />
          {person.longitude !== '' ? (
            <p className="hint">
              <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                {ui.longitude} {Number(person.longitude).toFixed(2)}°
              </span>
              <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                {person.timezone}
              </span>
            </p>
          ) : (
            <p className="mt-1.5 text-xs leading-relaxed text-[rgba(27,23,16,.5)]">{ui.placeHint}</p>
          )}
        </div>
      </div>

      <div className="row">
        <span className="fl">{ui.birthDate}</span>
        <div>
          <input
            className="ink"
            type="date"
            value={person.birthDate}
            onChange={(e) => onChange({ ...person, birthDate: e.target.value })}
            aria-label={`${title} · ${ui.birthDate}`}
          />
        </div>
      </div>

      <div className="row">
        <span className="fl">{ui.birthTime}</span>
        <div>
          <input
            className="ink"
            type="time"
            value={person.birthTime}
            disabled={!person.timeKnown}
            onChange={(e) => onChange({ ...person, birthTime: e.target.value })}
            aria-label={`${title} · ${ui.birthTime}`}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={!person.timeKnown}
              onChange={(e) => onChange({ ...person, timeKnown: !e.target.checked })}
            />
            {ui.timeUnknown}
          </label>
          {!person.timeKnown && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-[rgba(27,23,16,.55)]">{ui.timeUnknownNote}</p>
          )}
        </div>
      </div>

      <div className="row">
        <span className="fl">{ui.gender}</span>
        <div className="sex">
          <label>
            <input
              type="radio"
              name={`gender-${title}`}
              checked={person.gender === 'female'}
              onChange={() => onChange({ ...person, gender: 'female' })}
            />
            {ui.female}
          </label>
          <label>
            <input
              type="radio"
              name={`gender-${title}`}
              checked={person.gender === 'male'}
              onChange={() => onChange({ ...person, gender: 'male' })}
            />
            {ui.male}
          </label>
        </div>
      </div>

      <div className="row">
        <span className="fl">
          <button type="button" className="text-left" onClick={() => setAdvanced((v) => !v)}>
            {advanced ? '▾' : '▸'} {ui.advanced}
          </button>
        </span>
        <div>
          {advanced && (
            <div className="border border-[rgba(27,23,16,.14)] bg-[rgba(27,23,16,.03)] p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="field">
                  <span className="fl">{ui.longitude}</span>
                  <input
                    className="ink"
                    type="number"
                    step="0.01"
                    value={person.longitude}
                    onChange={(e) => onChange({ ...person, longitude: e.target.value })}
                    placeholder="101.69"
                  />
                </div>
                <div className="field">
                  <span className="fl">{ui.timezone}</span>
                  <input
                    className="ink"
                    value={person.timezone}
                    onChange={(e) => onChange({ ...person, timezone: e.target.value })}
                    placeholder="Asia/Shanghai"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SynastryClient({ checkoutOpen = false }: { checkoutOpen?: boolean }) {
  const { lang } = useLang();
  const ui = SYNASTRY_UI[lang].form;
  const router = useRouter();

  const [a, setA] = useState<Person>(EMPTY);
  const [b, setB] = useState<Person>(EMPTY);
  const [pairLabel, setPairLabel] = useState('');

  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewErr, setPreviewErr] = useState('');
  const [previewing, setPreviewing] = useState(false);

  const [pay, setPay] = useState<Pay | null>(null);
  const [buying, setBuying] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [actionErr, setActionErr] = useState('');

  const [restored, setRestored] = useState(false);
  const [paidBack, setPaidBack] = useState(false);

  /** 切换语言时自动用新语言重跑一次预览，避免页面语言与预览文字不一致。 */
  const hadPreview = useRef(false);

  const bothTimeKnown = a.timeKnown && b.timeKnown;

  async function loadEntitlement(): Promise<Pay | null> {
    try {
      const res = await fetch('/api/payment/entitlement');
      if (!res.ok) return null;
      const data = (await res.json()) as Pay;
      setPay(data);
      return data;
    } catch {
      return null;
    }
  }

  // 首屏：恢复草稿 + 查询权益（?paid=1 时给出一键生成的提示）。
  useEffect(() => {
    const paid = new URLSearchParams(window.location.search).get('paid') === '1';
    const draft = readDraft();
    if (draft) {
      setA(draft.a);
      setB(draft.b);
      setPairLabel(draft.pairLabel);
      setRestored(true);
    }
    if (paid) setPaidBack(true);
    void loadEntitlement();
  }, []);

  function saveDraft() {
    writeDraft({ a, b, pairLabel });
  }

  async function runPreview() {
    setPreviewErr('');
    if (!isComplete(a) || !isComplete(b)) {
      setPreviewErr(ui.errIncomplete);
      return;
    }
    setPreviewing(true);
    try {
      const res = await fetch('/api/synastry/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, a: toPayload(a), b: toPayload(b) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        const code = (data as { error?: string } | null)?.error;
        if (res.status === 429 || code === 'RATE_LIMITED') setPreviewErr(ui.errRateLimited);
        else if (code === 'INVALID_REQUEST' || code === 'INVALID_LANGUAGE') setPreviewErr(ui.errInvalid);
        else setPreviewErr(ui.errGeneric);
        setPreview(null);
        hadPreview.current = false;
        return;
      }
      setPreview({
        bandLabel: String(data.bandLabel ?? ''),
        summary: String(data.summary ?? ''),
        oneDimension: {
          key: String(data.oneDimension?.key ?? ''),
          heading: String(data.oneDimension?.heading ?? ''),
          body: String(data.oneDimension?.body ?? ''),
        },
        advice: Array.isArray(data.advice) ? data.advice.map((x: unknown) => String(x)) : [],
        disclaimer: String(data.disclaimer ?? ''),
        partial: Boolean(data.partial),
      });
      hadPreview.current = true;
    } catch {
      setPreviewErr(ui.errGeneric);
    } finally {
      setPreviewing(false);
    }
  }

  // 语言切换后用新语言重跑预览（竞态由「最后一次成功响应覆盖」兜底即可）。
  useEffect(() => {
    if (hadPreview.current) void runPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  function goLogin() {
    saveDraft();
    router.push(`/auth?next=${encodeURIComponent('/synastry/new')}`);
  }

  async function startCheckout(billing?: CheckoutBillingFields) {
    saveDraft();
    setBuying(true);
    setActionErr('');
    if (!billing) trackEvent(E.CHECKOUT_STARTED, { provider: 'dodo', from: 'synastry' });
    try {
      const res = await fetch('/api/dodo/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: 'synastry_report', ...billing }),
      });
      const data = await res.json().catch(() => null);
      if (data?.error === 'BILLING_REQUIRED' && !billing) {
        setBillingOpen(true);
        return;
      }

      if (res.ok && data?.url) {
        recordEntry('pair','checkout_started'); window.location.href = data.url as string;
        return;
      }
      const code = (data as { error?: string } | null)?.error;
      if (res.status === 401 || code === 'NEED_LOGIN') {
        router.push(`/auth?next=${encodeURIComponent('/synastry/new')}`);
        return;
      }
      if (code === 'SYNASTRY_CLOSED') setActionErr(ui.checkoutClosed);
      else if (code === 'PAYMENTS_NOT_CONFIGURED' || code === 'DEMO_MODE') setActionErr(ui.paymentsUnavailable);
      else setActionErr(ui.genError);
    } catch {
      setActionErr(ui.genError);
    } finally {
      setBuying(false);
    }
  }

  async function generate() {
    setActionErr('');
    if (!bothTimeKnown) {
      setActionErr(ui.needTimeBoth);
      return;
    }
    if (!isComplete(a) || !isComplete(b)) {
      setActionErr(ui.errIncomplete);
      return;
    }
    setGenerating(true);
    saveDraft();
    try {
      const res = await fetch('/api/synastry/full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, a: toPayload(a), b: toPayload(b), pairLabel: pairLabel.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.reportId) {
        clearDraft();
        router.push(`/report/synastry/${String(data.reportId)}`);
        return;
      }
      const code = (data as { error?: string } | null)?.error;
      if (res.status === 402 || code === 'PAYMENT_REQUIRED') {
        // 权益与本地状态不同步：回落到付费卡，让用户重新走一遍解锁。
        setPay((prev) => (prev ? { ...prev, synastryUnlocked: false } : prev));
        setActionErr(ui.payRequired);
      } else if (res.status === 401 || code === 'NEED_LOGIN') {
        goLogin();
      } else if (code === 'TIME_UNKNOWN') {
        setActionErr(ui.needTimeBoth);
      } else if (res.status === 429 || code === 'RATE_LIMITED') {
        setActionErr(ui.genRateLimited);
      } else {
        setActionErr(ui.genError);
      }
    } catch {
      setActionErr(ui.genError);
    } finally {
      setGenerating(false);
    }
  }

  const unlocked = Boolean(pay?.synastryUnlocked);
  const paymentsOff = Boolean(pay && (!pay.paymentsEnabled || pay.isDemo));

  return (
    <div className="page">
      {billingOpen && <CheckoutBillingDialog lang={lang} busy={buying} error={actionErr} onClose={() => setBillingOpen(false)} onContinue={billing => void startCheckout(billing)} />}
      <div className="page-bg" aria-hidden="true" />
      <Starfield />

      <div className="wrap">
        <div className="page-grid">
          <aside className="side">
            <p className="label">
              <span className="cn">{ui.eyebrow}</span>
            </p>
            <h1>{ui.title}</h1>
            <p className="intro">{ui.intro}</p>
          </aside>

          <section className="form-col">
            {(restored || paidBack) && (
              <div className="mb-6 border border-[rgba(244,238,225,.18)] bg-[rgba(244,238,225,.04)] px-5 py-4">
                {paidBack && <p className="text-sm text-[rgba(244,238,225,.9)]">{ui.paidTitle}</p>}
                <p className="mt-1 text-xs leading-relaxed text-[rgba(244,238,225,.6)]">
                  {paidBack ? ui.paidNote : ui.draftRestored}
                </p>
              </div>
            )}

            <div className="row" style={{ gridTemplateColumns: 'minmax(0, 1fr)', borderTop: 0 }}>
              <div className="fields">
                <span className="fl" style={{ paddingTop: 6 }}>{ui.pairLabel}</span>
                <input
                  className="ink cn"
                  style={{ maxWidth: 'none' }}
                  value={pairLabel}
                  maxLength={40}
                  onChange={(e) => setPairLabel(e.target.value)}
                  placeholder={ui.pairLabelPlaceholder}
                  aria-label={ui.pairLabel}
                />
              </div>
            </div>

            <div className="pair-sheets grid gap-6">
              <PersonCard ui={ui} lang={lang} title={ui.personA} person={a} onChange={setA} />
              <PersonCard ui={ui} lang={lang} title={ui.personB} person={b} onChange={setB} />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button className="btn" disabled={previewing} onClick={runPreview}>
                {previewing ? ui.previewing : ui.preview}
                {!previewing && <span className="arw" aria-hidden="true">→</span>}
              </button>
              {previewErr && <p className="m-0 text-sm text-[#d98a7a]">{previewErr}</p>}
            </div>
          </section>
        </div>
      </div>

      {/* 预览结果：付费内容不在响应里，这里只渲染免费部分 */}
      {preview && (
        <section className="report">
          <div className="report-wrap">
            <section className="chapter">
              <div className="ch-head">
                <span className="ch-no">01</span>
                <h2>{ui.previewHeading}</h2>
              </div>
              <div className="ch-body">
                <p className="lede">{preview.bandLabel}</p>
                <p>{preview.summary}</p>
              </div>
            </section>

            {preview.partial && (
              <div className="mt-8 border border-[rgba(244,238,225,.18)] bg-[rgba(244,238,225,.04)] px-5 py-4">
                <p className="m-0 text-sm text-[rgba(244,238,225,.9)]">{ui.partialTitle}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-[rgba(244,238,225,.62)]">{ui.partialNote}</p>
              </div>
            )}

            <section className="chapter">
              <div className="ch-head">
                <span className="ch-no">02</span>
                <h2>{preview.oneDimension.heading}</h2>
              </div>
              <p className="ch-body">{preview.oneDimension.body}</p>
            </section>

            <section className="chapter">
              <div className="ch-head">
                <span className="ch-no">03</span>
                <h2>{ui.adviceHeading}</h2>
              </div>
              <div className="ch-body">
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
                  {preview.advice.map((item, i) => (
                    <li
                      key={i}
                      style={{ borderLeft: '1px solid rgba(244,238,225,.2)', paddingLeft: 16 }}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <p className="fineprint">{preview.disclaimer}</p>
          </div>
        </section>
      )}

      {/* 付费 / 生成卡片：内容只写后端真实返回的章节 */}
      {pay && (
        <section className="unlock" id="unlock">
          <div className="seal" aria-hidden="true">合盘</div>
          <p className="label"><span className="cn">{ui.unlockTitle}</span></p>
          <h2>{unlocked ? ui.generateNow : ui.unlockTitle}</h2>
          <p>{unlocked ? ui.paidNote : ui.unlockIntro}</p>

          <div className="unlock-includes">
            <p className="label"><span className="cn">{ui.unlockIncludes}</span></p>
            <ul>
              {ui.unlockItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {!bothTimeKnown && (
            <p style={{ color: 'var(--gold-lit)' }}>{ui.needTimeBoth}</p>
          )}

          <div className="unlock-actions">
            {paymentsOff ? (
              <p>{ui.paymentsUnavailable}</p>
            ) : !unlocked && !checkoutOpen ? (
              <p>{ui.checkoutClosed}</p>
            ) : unlocked ? (
              <button className="btn" disabled={generating || !bothTimeKnown} onClick={generate}>
                {generating ? ui.generating : ui.generateNow}
                {!generating && <span className="arw" aria-hidden="true">→</span>}
              </button>
            ) : pay.loggedIn ? (
              <button className="btn" disabled={buying || !bothTimeKnown} onClick={() => void startCheckout()}>
                {buying ? ui.generating : ui.unlockCta}
                {!buying && <span className="arw" aria-hidden="true">→</span>}
              </button>
            ) : (
              <button className="btn" disabled={!bothTimeKnown} onClick={goLogin}>
                {ui.unlockCta}
                <span className="arw" aria-hidden="true">→</span>
              </button>
            )}
          </div>

          {!unlocked && !paymentsOff && checkoutOpen && pay.provider === 'dodo' && <PaymentMethodBadges lang={lang} />}

          {!pay.loggedIn && !paymentsOff && (unlocked || checkoutOpen) && (
            <p className="fine" style={{ marginTop: 14 }}>{ui.needLogin}</p>
          )}
          {generating && <p className="fine" style={{ marginTop: 18 }}>{ui.generatingNote}</p>}
          {actionErr && <p style={{ color: '#d98a7a', marginTop: 18 }}>{actionErr}</p>}
          <p className="fine">{SYNASTRY_UI[lang].report.fine}</p>
        </section>
      )}
    </div>
  );
}