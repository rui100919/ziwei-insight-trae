import type { Metadata } from 'next';
import Link from 'next/link';
import { EN_ARTICLES, articlePath } from '@/lib/en';
import { SampleExcerpts } from '@/components/SampleExcerpts';
import { WealthPalaceSampleZh } from '@/components/WealthPalaceSampleZh';
import { ReportComparison } from '@/components/ReportComparison';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Free Zi Wei Dou Shu Chart & Plain-English Reading',
  description:
    'Calculate your free Zi Wei Dou Shu (Purple Star Astrology) chart using your birth date, local time and birthplace. Explore the twelve palaces in plain English, without signing up.',
  alternates: { canonical: '/en', languages: { en: '/en', es: '/es', ko: '/ko', 'x-default': '/' } },
  openGraph: {
    type: 'website',
    url: '/en',
    siteName: 'Zi Wei Insight',
    title: 'Free Zi Wei Dou Shu Chart & Plain-English Reading',
    description:
      'A free Zi Wei Dou Shu chart in under a minute, no sign-up. A clear reading of your work, money, and relationships — no predictions.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Zi Wei Dou Shu Chart & Plain-English Reading',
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
      <div className="guide guide-en">
        <div className="guide-inner">
          <div className="guide-hero">
          <nav className="guide-crumb" aria-label="Breadcrumb">
            <Link href="/">中文</Link>
            <span aria-hidden="true">/</span>
            <span className="current">English</span>
          </nav>

          <p className="eyebrow">Zi Wei Dou Shu · Purple Star Astrology</p>
          <h1>Free Zi Wei Dou Shu chart, explained in plain English.</h1>
          <div className="guide-meta">
            <span>Under a minute · free · no sign-up</span>
            <span>Tendencies only, no predictions</span>
          </div>

          <p className="guide-lead hidden sm:block">
            Enter your birth date, time and place to get a free chart and a short reading. No account needed to start.
          </p>


          <div className="guide-screen-cta !block" aria-label="Start with Zi Wei Insight">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link href="/chart/new?lang=en" className="btn !px-3 sm:!px-5">
                Get my free chart
              </Link>
              <Link href="/en/read-chart-screenshot" className="btn-ghost !px-3 sm:!px-5" aria-describedby="screenshot-note">
                Read a chart screenshot
              </Link>
            </div>
            <p id="screenshot-note" className="mt-2 text-sm text-[#b9c4d6]">
              New here? Get a free chart from your birth details. Already have one? Read a screenshot — Chinese or
              English.
            </p>
            <Link href="/full-preview?lang=en" className="mt-1 inline-block text-sm text-gold underline underline-offset-4">
              Preview a full report
            </Link>
            <p className="mt-1 text-xs text-[#dfcfae] sm:hidden">Full report: $9.99 USD one-time · no subscription</p>
          </div>

          {/* 先给一张虚构样例：看得懂再往下走。
              小屏用 flex order 排在按钮之后，避免把主入口挤下去。 */}
          <div className="guide-hero-sample mt-4 sm:mt-7">
            <WealthPalaceSampleZh lang="en" />
          </div>

          <div className="guide-meta hero-meta-tail hidden sm:flex">
            <span>Open-source engine</span>
            <span>Cities worldwide</span>
            <span>One-time $9.99 · no subscription</span>
          </div>
        </div>

          <ReportComparison lang="en" showSample={false} />
          <SampleExcerpts lang="en" />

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