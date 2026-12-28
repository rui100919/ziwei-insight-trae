'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/i18n';
import { useLang } from '@/components/LangProvider';
import { SYNASTRY_UI } from '@/lib/synastry/ui-strings';
import { ME_UI } from '@/lib/synastry/ui-me';

export default function SynastryLanding({ initialLang, explicit }: { initialLang: Lang; explicit: boolean }) {
  const { lang: preferred } = useLang();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // For an explicit language URL, SSR and client agree. Otherwise use the browser
  // or saved manual preference once the site LangProvider has mounted.
  const lang = explicit || !mounted ? initialLang : preferred;
  const localized = (path: string) => `${path}?lang=${lang}`;
  const ui = SYNASTRY_UI[lang].landing;

  return (
    <div className="page">
      <div className="page-bg" aria-hidden="true" />

      <div className="wrap">
        <p className="label">
          <span className="cn">{ui.eyebrow}</span>
          <span className="en">Synastry</span>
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
        <p
          style={{
            margin: '24px 0 0',
            maxWidth: 620,
            fontSize: 14,
            lineHeight: 2.05,
            color: 'var(--muted)',
          }}
        >
          {ui.intro}
        </p>

        <div className="flex flex-wrap gap-4" style={{ marginTop: 36 }}>
          <Link href={localized("/synastry/new")} className="btn">
            {ui.primaryCta}
            <span className="arw" aria-hidden="true">→</span>
          </Link>
          <Link href={localized("/synastry/me")} className="btn-ghost">{ME_UI[lang].landingCta}</Link>
        </div>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gold" style={{ marginTop: 16, marginBottom: 24 }}>
          <Link href={localized("/chart/new")} className="underline underline-offset-4">{ui.chartCta}</Link>
          <Link href={localized("/full-preview")} className="underline underline-offset-4">{ui.sampleCta}</Link>
        </p>
      </div>

      <section className="steps">
        <div className="wrap">
          <div className="steps-head">
            <div>
              <p className="eyebrow">{ui.dimsTitle}</p>
              <h2>{ui.whatTitle}</h2>
            </div>
          </div>
          <p style={{ margin: '22px 0 0', maxWidth: 620, fontSize: 14, lineHeight: 2.05, color: 'var(--muted)' }}>
            {ui.whatBody}
          </p>

          <div className="steps-grid">
            {ui.dims.map((dim, i) => (
              <div className="step" key={dim.name}>
                <div className="step-num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{dim.name}</h3>
                <p>{dim.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: 'clamp(64px, 8vw, 104px) 0' }}>
        <div className="wrap grid gap-12 md:grid-cols-2">
          <div className="unlock-includes" style={{ margin: 0 }}>
            <p className="label">
              <span className="cn">{ui.freeTitle}</span>
            </p>
            <ul>
              {ui.freeItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="unlock-includes" style={{ margin: 0 }}>
            <p className="label">
              <span className="cn">{ui.paidTitle}</span>
            </p>
            <p style={{ margin: '0 0 14px', color: 'var(--gold-lit)', letterSpacing: '.06em', fontSize: 13 }}>
              {ui.paidPrice}
            </p>
            <ul>
              {ui.paidItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div style={{ marginTop: 24 }}>
              <Link href={localized("/synastry/new")} className="btn">
                {ui.primaryCta}
                <span className="arw" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="wrap">
          <p className="fineprint" style={{ maxWidth: '68ch' }}>{ui.disclaimer}</p>
        </div>
      </section>
    </div>
  );
}