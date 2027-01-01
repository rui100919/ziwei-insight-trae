import type { Metadata } from 'next';
import Calculator from '@/components/entry/Calculator'
import Link from 'next/link';

const PATH = '/en/free-zi-wei-chart';
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Free Zi Wei Dou Shu Calculator – Your 12-Palace Chart',
  description:
    'Calculate your free 12-palace Zi Wei Dou Shu chart with your birth date, time and city. No sign-up. Interpretations are for cultural reference only.',
  alternates: { canonical: PATH, languages: { en: PATH, 'x-default': '/' } },
  openGraph: {
    type: 'website',
    url: PATH,
    siteName: 'Zi Wei Insight',
    title: 'Free Zi Wei Dou Shu Calculator – Your 12-Palace Chart',
    description:
      'Learn how to calculate your Zi Wei Dou Shu (ZWDS) birth chart for free, with no account. Interpretations are for cultural reference only.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Zi Wei Dou Shu Calculator – Your 12-Palace Chart',
    description:
      'Learn how to calculate your Zi Wei Dou Shu (ZWDS) birth chart for free, with no account. Interpretations are for cultural reference only.',
  },
};

const STEPS = [
  {
    idx: '01',
    title: 'Enter your birth details',
    body: 'Date, time to the hour if you know it, and the city you were born in. The city matters: the engine corrects for true solar time at that longitude.',
  },
  {
    idx: '02',
    title: 'The chart is calculated',
    body: 'The engine converts to the lunar calendar, places the twelve palaces, and positions the stars. Nothing is drawn by hand, so the same details always give the same chart.',
  },
  {
    idx: '03',
    title: 'Read the summary',
    body: 'You get the chart plus an excerpt of the reading, covering the core self and how you tend to work. You can generate the basic interpretation without an account; sign in to save it or unlock the full report.',
  },
];

const COVERED = [
  'The core self palace — how you tend to decide and where you get stuck',
  'Career and role — what kind of work drains you and what kind holds you',
  'Money — how it arrives, how it leaves, which pattern repeats',
  'Partnership, family and peers — where friction usually starts',
  'Health and energy — where you run down, described in habits rather than diagnoses',
  'The annual layer — which of the four transformations is active this year',
];

const NOT_COVERED = [
  'Dates of events, or “when will this happen” questions',
  'Predictions about other people’s behaviour',
  'Medical, legal or financial advice',
  'Anything that cannot be traced to a star sitting in a palace',
];

const FAQ = [
  {
    question: 'Is the chart really free?',
    answer:
      'Yes. The chart and basic reading are free without an account. Sign in to save your reading or unlock the detailed report.',
  },
  {
    question: 'Do you store my birth details?',
    answer:
      'For an anonymous chart, the calculation happens in the request and the chart stays in your browser. If you create an account, your birth details are stored so your chart can be reopened; they are not sold or shared.',
  },
  {
    question: 'What if I do not know my exact birth time?',
    answer:
      'Choose “Birth time uncertain” to see the facts that do not change with the birth hour and compare twelve possible time slots. Select the hour that best fits your recollection or life events before generating a reading. The candidates can help narrow down the possibilities, but cannot establish an exact birth time.',
  },
  {
    question: 'Why does the reading stop partway?',
    answer:
      'The free reading is intentionally concise. A paid report adds the complete palace-by-palace interpretation and the twelve decade cycles.',
  },
];

export default function FreeZiWeiChartPage() {
  const url = `${SITE}${PATH}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Free Zi Wei Dou Shu (ZWDS) Chart Calculator',
        url,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Web',
        inLanguage: 'en',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description:
          'Generate a Zi Wei Dou Shu chart from birth date, time and place, without an account.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="guide">
        <div className="guide-inner">
          <nav className="guide-crumb" aria-label="Breadcrumb">
            <Link href="/en">English</Link>
            <span aria-hidden="true">/</span>
            <span className="current">Free chart</span>
          </nav>

          <p className="eyebrow">Free tool</p>
          <h1>Free Zi Wei Dou Shu Calculator – Your 12-Palace Chart</h1>
          <div className="guide-meta">
            <span>About a minute</span>
            <span>No email, no phone number</span>
          </div>

          <p className="guide-lead">
            Enter your birth date, time and place, and the chart appears immediately. There is no account step, no
            email confirmation, and no phone number — the tool does the calculation and shows you the result. The interpretation is for cultural reference only, not a prediction.
          </p>
          <p className="guide-lead">
            The chart is produced by an open-source engine, so the calculation is reproducible: anyone who enters
            the same details gets the same chart. The reading you see afterwards only refers to what is in it.
          </p>

          <Calculator en={true}/>
          <div className="guide-screen-cta">
            <Link href="/chart/new?lang=en" className="btn">
              Get your free chart
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
            <Link className="btn-ghost" href="/full-preview?lang=en">
              See a sample reading first
            </Link>
          </div>

          <section className="guide-section">
            <h2>How it works</h2>
            <div className="guide-grid">
              {STEPS.map((step) => (
                <div className="guide-card" key={step.idx}>
                  <span className="idx">{step.idx}</span>
                  <span className="body">
                    <span className="nm">{step.title}</span>
                    <span className="tt">{step.body}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="guide-section">
            <h2>What the reading covers</h2>
            <ul>
              {COVERED.map((line) => (
                <li key={line.slice(0, 18)}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="guide-section">
            <h2>What it will not do</h2>
            <p>
              A chart describes patterns, not events. Being clear about the boundary is part of the method — a
              reading that promises outcomes is no longer describing your chart.
            </p>
            <ul>
              {NOT_COVERED.map((line) => (
                <li key={line.slice(0, 18)}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="guide-section">
            <h2>What requires an account?</h2>
            <p>
              The chart and basic reading are free without an account. Sign in if you want to save it to your account;
              paid reports go further, with the complete palace-by-palace
              interpretation and the twelve decade cycles, for a one-time fee.
            </p>
            <p>
              No subscription is involved, and nothing renews automatically. If you would rather not register at
              all, the sample report shows what the full version looks like.
            </p>
          </section>

          <section className="guide-faq" aria-labelledby="faq-title">
            <h2 id="faq-title">Common questions</h2>
            <dl>
              {FAQ.map((item) => (
                <div className="guide-faq-item" key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="digest-note">
            For cultural reference only: Zi Wei Dou Shu is used here for self-reflection and cultural study. Nothing on this site is a
            prediction, a diagnosis or life advice.
          </p>

          <div className="guide-cta">
            <div>
              <p className="eyebrow">Ready</p>
              <h2>Calculate your chart</h2>
              <p>Date, time, city. The chart appears in about a minute, and no account is needed to see it.</p>
            </div>
            <Link href="/chart/new?lang=en" className="btn">
              Start
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          <nav className="guide-related" aria-label="Related reading">
            <p className="eyebrow">Keep reading</p>
            <ul>
              <li>
                <Link href="/synastry?lang=en">
                  <span className="nm">Chinese astrology compatibility</span>
                  <span className="tt">Compare two birth charts with a free relationship preview.</span>
                </Link>
              </li>
              <li>
                <Link href="/en/unknown-birth-time">
                  <span className="nm">Birth time uncertain?</span>
                  <span className="tt">Learn how to compare candidate hours and check overseas birth times.</span>
                </Link>
              </li>
              <li>
                <Link href="/en/what-is-zi-wei-dou-shu">
                  <span className="nm">What is Zi Wei Dou Shu?</span>
                  <span className="tt">The twelve palaces, the fourteen stars, and how the chart is built.</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </article>
    </>
  );
}