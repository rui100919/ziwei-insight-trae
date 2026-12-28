'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CityPicker } from '@/components/CityPicker';
import { useLang } from '@/components/LangProvider';
import { cityName, type City } from '@/lib/cities';
import { SYNASTRY_UI } from '@/lib/synastry/ui-strings';
import { ME_UI } from '@/lib/synastry/ui-me';

interface Person {
  birthDate: string;
  birthTime: string;
  timeKnown: boolean;
  birthPlace: string;
  timezone: string;
  longitude: string;
  gender: 'male' | 'female';
}

const EMPTY: Person = {
  birthDate: '',
  birthTime: '12:00',
  timeKnown: true,
  birthPlace: '',
  timezone: '',
  longitude: '',
  gender: 'female',
};

interface SelfPattern {
  attraction: string;
  invest: string;
  drain: string;
  partnerView: string;
}

/** 单人「关系模式」：填一次自己的资料，得到三段结论 + 一条可转发的分享链接。 */
export function MeClient() {
  const { lang } = useLang();
  const ui = ME_UI[lang];
  const form = SYNASTRY_UI[lang].form;

  const [p, setP] = useState<Person>(EMPTY);
  const [result, setResult] = useState<SelfPattern | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareUnavailable, setShareUnavailable] = useState(false);
  const [running, setRunning] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  async function submit() {
    setErr('');
    if (!p.birthDate || !p.birthPlace.trim() || !p.timezone.trim()) {
      setErr(ui.invalid);
      return;
    }
    setRunning(true);
    try {
      const res = await fetch('/api/synastry/self', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          birth: {
            birthDate: p.birthDate,
            birthTime: p.timeKnown ? p.birthTime : '12:00',
            timeKnown: p.timeKnown,
            birthPlace: p.birthPlace.trim(),
            timezone: p.timezone.trim(),
            longitude: p.longitude === '' ? null : Number(p.longitude),
            gender: p.gender,
          },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.pattern) {
        setErr(res.status === 429 ? form.errRateLimited : ui.invalid);
        setResult(null);
        return;
      }
      setResult({
        attraction: String(data.pattern.attraction ?? ''),
        invest: String(data.pattern.invest ?? ''),
        drain: String(data.pattern.drain ?? ''),
        partnerView: String(data.pattern.partnerView ?? ''),
      });
      setShareUrl(typeof data.shareUrl === 'string' ? data.shareUrl : null);
      setShareUnavailable(Boolean(data.shareUnavailable));
    } catch {
      setErr(ui.invalid);
    } finally {
      setRunning(false);
    }
  }

  async function copy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用时用户可手动复制输入框里的链接
    }
  }

  const sections: Array<{ heading: string; body: string }> = result
    ? [
        { heading: ui.attraction, body: result.attraction },
        { heading: ui.invest, body: result.invest },
        { heading: ui.drain, body: result.drain },
      ]
    : [];

  return (
    <div className="page">
      <div className="page-bg" aria-hidden="true" />
      <div className="wrap">
        <p className="label">
          <span className="cn">{ui.eyebrow}</span>
          <span className="en">Self Pattern</span>
        </p>
        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(30px, 4vw, 52px)',
            lineHeight: 1.34,
            fontWeight: 400,
            letterSpacing: '.03em',
            color: 'var(--cream)',
          }}
        >
          {ui.title}
        </h1>
        <p style={{ margin: '24px 0 0', maxWidth: 620, fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>
          {ui.intro}
        </p>

        <div className="sheet" style={{ marginTop: 40 }}>
          <div className="row">
            <span className="fl">{form.birthDate}</span>
            <div>
              <input
                className="ink"
                type="date"
                value={p.birthDate}
                onChange={(e) => setP({ ...p, birthDate: e.target.value })}
                aria-label={form.birthDate}
              />
            </div>
          </div>

          <div className="row">
            <span className="fl">{form.birthTime}</span>
            <div>
              <input
                className="ink"
                type="time"
                value={p.birthTime}
                disabled={!p.timeKnown}
                onChange={(e) => setP({ ...p, birthTime: e.target.value })}
                aria-label={form.birthTime}
              />
              <label className="check">
                <input
                  type="checkbox"
                  checked={!p.timeKnown}
                  onChange={(e) => setP({ ...p, timeKnown: !e.target.checked })}
                />
                {form.timeUnknown}
              </label>
            </div>
          </div>

          <div className="row">
            <span className="fl">{form.birthPlace}</span>
            <div>
              <CityPicker
                lang={lang}
                value={p.birthPlace}
                onChange={(value) => setP({ ...p, birthPlace: value, longitude: '' })}
                onSelect={(city: City) =>
                  setP({ ...p, birthPlace: cityName(city, lang), timezone: city.tz, longitude: String(city.lon) })
                }
                sheet
              />
              {p.longitude !== '' ? (
                <p className="hint">
                  <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                    {form.longitude} {Number(p.longitude).toFixed(2)}°
                  </span>
                  <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                    {p.timezone}
                  </span>
                </p>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-[rgba(27,23,16,.5)]">{form.placeHint}</p>
              )}
            </div>
          </div>

          <div className="row">
            <span className="fl">{form.gender}</span>
            <div className="sex">
              <label>
                <input
                  type="radio"
                  name="self-gender"
                  checked={p.gender === 'female'}
                  onChange={() => setP({ ...p, gender: 'female' })}
                />
                {form.female}
              </label>
              <label>
                <input
                  type="radio"
                  name="self-gender"
                  checked={p.gender === 'male'}
                  onChange={() => setP({ ...p, gender: 'male' })}
                />
                {form.male}
              </label>
            </div>
          </div>

          {err ? <p className="error">{err}</p> : null}

          <div style={{ marginTop: 22 }}>
            <button type="button" className="btn" onClick={submit} disabled={running}>
              {running ? ui.running : ui.submit}
              <span className="arw" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {result ? (
          <>
            <section style={{ marginTop: 48 }}>
              {sections.map((s) => (
                <div key={s.heading} className="unlock-includes" style={{ marginTop: 18 }}>
                  <p className="label">
                    <span className="cn">{s.heading}</span>
                  </p>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>{s.body}</p>
                </div>
              ))}
            </section>

            <section style={{ marginTop: 40 }}>
              <p className="label">
                <span className="cn">{ui.shareTitle}</span>
              </p>
              <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>{ui.shareHint}</p>
              {shareUrl ? (
                <div className="flex flex-wrap items-center gap-3">
                  <input className="ink" readOnly value={shareUrl} aria-label={ui.shareTitle} style={{ minWidth: 280 }} />
                  <button type="button" className="btn-ghost" onClick={copy}>
                    {copied ? ui.copied : ui.copy}
                  </button>
                </div>
              ) : shareUnavailable ? (
                <p className="fine">{ui.shareUnavailable}</p>
              ) : null}
            </section>

            <section style={{ marginTop: 40 }}>
              <Link href="/synastry/new" className="btn">
                {ui.ctaFull}
                <span className="arw" aria-hidden="true">→</span>
              </Link>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}