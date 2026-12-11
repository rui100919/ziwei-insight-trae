import type { Metadata } from 'next';
import Link from 'next/link';
import { EN_ARTICLES, articlePath } from '@/lib/en';
import { t } from '@/lib/i18n';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Zi Wei Dou Shu (Purple Star Astrology), read plainly',
  description:
    'A free Zi Wei Dou Shu (Purple Star Astrology) chart, calculated by an open-source engine. No sign-up, no phone number, no predictions — just your chart and a reading that stays inside it.',
  alternates: { canonical: '/en', languages: { en: '/en', es: '/es', ko: '/ko', 'x-default': '/' } },
  openGraph: {
    type: 'website',
    url: '/en',
    siteName: 'Zi Wei Insight',
    title: 'Zi Wei Dou Shu: what your birth hour says about you',
    description:
      'A free Zi Wei Dou Shu chart in under a minute, no sign-up. A clear reading of your work, money, and relationships — no predictions.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zi Wei Dou Shu: what your birth hour says about you',
    description:
      'Free chart in under a minute, no sign-up. A clear reading of your work, money, and relationships.',
  },
};

const POINTS = [
  {
    idx: '01',
    title: 'Free, without an account',
    body: 'Enter your birth date, time and place, and you get the chart straight away. No email, no phone number, no “continue with Google”.',
  },
  {
    idx: '02',
    title: 'The same chart, whoever runs it',
    body: 'Charts are computed by an open-source engine: the same birth data always produces the same chart. Nothing is drawn by hand to fit a story.',
  },
  {
    idx: '03',
    title: 'No predictions',
    body: 'Readings describe tendencies and trade-offs, not events. You will not be told what will happen to you, and nothing here is medical, legal or financial advice.',
  },
];

export default function EnglishHome() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Zi Wei Insight',
    url: `${SITE}/en`,
    inLanguage: 'en',
    description:
      'Free Zi Wei Dou Shu charts calculated by an open-source engine, with readings that stay inside the chart.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="guide">
        <div className="guide-inner">
          <nav className="guide-crumb" aria-label="Breadcrumb">
            <Link href="/">中文</Link>
            <span aria-hidden="true">/</span>
            <span className="current">English</span>
          </nav>

          <p className="eyebrow">Zi Wei Dou Shu · Purple Star Astrology</p>
          <h1>See what your birth hour reveals about your work, money, and relationships.</h1>
          <div className="guide-meta">
            <span>Under a minute · free · no sign-up</span>
            <span>Tendencies only, no predictions</span>
          </div>

          <p className="guide-lead">
            Get your chart in under a minute, without an account, and read what it says about how you work, decide and
            recover. Zi Wei Dou Shu is a Chinese system of reading character and timing from the moment and place you
            were born: it draws a chart of twelve palaces and places stars inside them, and the reading explains what
            those placements suggest.
          </p>
          <p className="guide-lead">
            This site does one thing: it calculates that chart accurately, then explains it in plain language. The
            calculation is done by an open-source engine, so you can check it. The reading only refers to stars and
            palaces that are actually in your chart — no filler, no fortune-telling.
          </p>

          <div className="guide-screen-cta">
            <Link href="/chart/new" className="btn">
              Get your free chart
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
            <Link className="btn-ghost" href="/full-preview">
              See a sample reading
            </Link>
          </div>

          <div className="guide-meta">
            <span>Open-source engine</span>
            <span>Cities worldwide</span>
            <span>One-time $9.99 · no subscription</span>
          </div>

          <figure className="guide-sample">
            <figcaption>Sample · {t('en', 'sampleTag1')}</figcaption>
            <p>{t('en', 'sampleExcerpt1')}</p>
          </figure>

          <figure className="guide-sample">
            <figcaption>Sample · {t('en', 'sampleTag2')}</figcaption>
            <p>{t('en', 'sampleExcerpt2')}</p>
          </figure>

          <figure className="guide-sample">
            <figcaption>Sample · {t('en', 'sampleTag4')}</figcaption>
            <p>{t('en', 'sampleExcerpt4')}</p>
          </figure>

          <figure className="guide-sample">
            <figcaption>Sample · {t('en', 'sampleTag3')}</figcaption>
            <p>{t('en', 'sampleExcerpt3')}</p>
          </figure>

          <section className="guide-section">
            <h2>How it works</h2>
            <div className="guide-grid">
              {POINTS.map((point) => (
                <div className="guide-card" key={point.idx}>
                  <span className="idx">{point.idx}</span>
                  <span className="body">
                    <span className="nm">{point.title}</span>
                    <span className="tt">{point.body}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="guide-section">
            <h2>Start with the basics</h2>
            <div className="guide-grid">
              <Link className="guide-card" href="/en/what-is-zi-wei-dou-shu">
                <span className="idx">A</span>
                <span className="body">
                  <span className="nm">What is Zi Wei Dou Shu?</span>
                  <span className="tt">The twelve palaces, the fourteen main stars, and how a chart is built.</span>
                </span>
              </Link>
              <Link className="guide-card" href="/en/free-zi-wei-chart">
                <span className="idx">B</span>
                <span className="body">
                  <span className="nm">Free Zi Wei Dou Shu chart</span>
                  <span className="tt">What you get, what you need to enter, and what the reading will not do.</span>
                </span>
              </Link>
              {EN_ARTICLES.map((article, i) => (
                <Link className="guide-card" key={article.slug} href={articlePath(article)}>
                  <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                  <span className="body">
                    <span className="nm">{article.name}</span>
                    <span className="tt">{article.title}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <p className="digest-note">
            Zi Wei Dou Shu is a traditional system used here for self-reflection and cultural study. Nothing on this
            site is a prediction, a diagnosis or life advice.
          </p>
        </div>
      </div>
    </>
  );
}