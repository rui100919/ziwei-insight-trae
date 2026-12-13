import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { normalizeLang, type Lang } from '@/lib/i18n';
import { SYNASTRY_META, SYNASTRY_UI } from '@/lib/synastry/ui-strings';
import { ME_UI } from '@/lib/synastry/ui-me';

/** 语言按请求头猜测（用户选择存在 localStorage，服务端读不到），用于标题与正文的静态多语言。 */
async function detectLang(): Promise<Lang> {
  try {
    const h = await headers();
    const accept = h.get('accept-language');
    if (accept) return normalizeLang(accept.split(',')[0]);
  } catch {
    // headers() 在部分渲染上下文不可用，回退默认语言。
  }
  return 'en';
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await detectLang();
  const meta = SYNASTRY_META[lang].landing;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: '/synastry' },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: '/synastry',
      siteName: 'Zi Wei Insight',
      title: meta.title,
      description: meta.description,
    },
  };
}

/** 合盘落地页：说明看什么、免费与付费各给什么，主 CTA 进 /synastry/new。 */
export default async function SynastryLandingPage() {
  const lang = await detectLang();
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
            color: '#f5eedf',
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
          <Link href="/synastry/new" className="btn">
            {ui.primaryCta}
            <span className="arw" aria-hidden="true">→</span>
          </Link>
          <Link href="/synastry/me" className="btn-ghost">{ME_UI[lang].landingCta}</Link>
          <Link href="/chart/new" className="btn-ghost">{ui.chartCta}</Link>
          <Link href="/full-preview" className="btn-ghost">{ui.sampleCta}</Link>
        </div>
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
              <Link href="/synastry/new" className="btn">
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