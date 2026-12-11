import type { Metadata } from 'next';
import Link from 'next/link';

const PATH = '/en/what-is-zi-wei-dou-shu';
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'What is Zi Wei Dou Shu? A plain introduction',
  description:
    'Zi Wei Dou Shu (Purple Star Astrology) is a Chinese system that reads character and timing from your birth moment. Here is how the chart is built, what the twelve palaces and fourteen main stars mean, and how to read one without exaggeration.',
  alternates: { canonical: PATH, languages: { en: PATH, 'x-default': '/' } },
  openGraph: {
    type: 'article',
    url: PATH,
    siteName: 'Zi Wei Insight',
    title: 'What is Zi Wei Dou Shu? A plain introduction',
    description:
      'How the chart is built, what the twelve palaces and fourteen main stars mean, and how to read one without exaggeration.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What is Zi Wei Dou Shu? A plain introduction',
    description:
      'How the chart is built, what the twelve palaces and fourteen main stars mean, and how to read one without exaggeration.',
  },
};

const SECTIONS: { heading: string; paragraphs: string[] }[] = [
  {
    heading: 'The short answer',
    paragraphs: [
      'Zi Wei Dou Shu — often translated as Purple Star Astrology — is a Chinese system of reading personality and timing from the moment and place of birth. It is roughly a thousand years old and is still widely used in Chinese-speaking countries, alongside the better-known BaZi (Four Pillars).',
      'Unlike Western astrology, it does not rely on planets. It builds a grid of twelve palaces — areas of life such as self, work, money, family, health — and places a set of named stars inside them. The reading comes from which stars sit in which palace, and how they relate to each other.',
      'That is the whole idea. Everything else is detail about how the grid is calculated and how the stars are interpreted.',
    ],
  },
  {
    heading: 'How the chart is calculated',
    paragraphs: [
      'The chart starts from your birth data: date, exact time, and place. Two conversions matter. First, the Chinese calendar: the year, month and day are taken in the lunar system, which is why the boundary of a year can fall in late January or February rather than on 1 January.',
      'Second, true solar time. A clock in Beijing and a clock in Berlin both show an average for their time zone; the sun does not. Zi Wei Dou Shu uses the local solar time at your birthplace, so the longitude you were born at is part of the input, not a rounding detail.',
      'From those inputs the engine determines the position of the twelve palaces and the placement of the stars. This step is mechanical and reproducible: the same birth data produces the same chart, whoever runs it. That is the part worth checking, and it is why this site runs the calculation on an open-source engine rather than by hand.',
    ],
  },
  {
    heading: 'The twelve palaces',
    paragraphs: [
      'The palaces are the rooms of the chart. Each one covers a domain: the core self, siblings and peers, partnership, children and creative work, money, health, travel, friends and subordinates, career, property and home, inner life, and parents or authority.',
      'Reading a chart means reading palace by palace, not star by star in isolation. The same star means different things depending on the room it sits in: an energetic star in the career palace describes how you work; the same star in the health palace describes how you spend energy and where you run down.',
      'One palace is always paired with its opposite, and the reading usually looks at both. This is why a one-line answer — “this star means you are stubborn” — is almost always wrong: it throws away the room, the pairing and the context.',
    ],
  },
  {
    heading: 'The fourteen main stars',
    paragraphs: [
      'Fourteen stars carry most of the meaning. They are not planets and not personality types; they are closer to recurring patterns of behaviour and appetite. Zi Wei, the “emperor”, tends to describe a need for control and legitimacy. Tian Ji describes analysis and restlessness. Tai Yang describes visibility and giving. Wu Qu describes execution and money. Tian Tong describes comfort and ease.',
      'The remaining stars — Lian Zhen, Tian Fu, Tai Yin, Tan Lang, Ju Men, Tian Xiang, Tian Liang, Qi Sha, Po Jun — each add a distinct flavour: principle, reserve, desire, argument, procedure, protection, decisiveness, rupture.',
      'A chart usually contains several of these. The reading is not “which one are you” but “which combination is doing the work in this area of your life”.',
    ],
  },
  {
    heading: 'The four transformations',
    paragraphs: [
      'On top of the stars sits a layer called Si Hua, the four transformations. Each year has a stem, and each stem assigns four transformations to four specific stars: one turns to wealth (Lu), one to authority (Quan), one to reputation (Ke), and one to friction (Ji).',
      'This is how Zi Wei Dou Shu reads time. Your birth chart is fixed; the annual layer changes, which is why the same person can have a steady year and then a difficult one without anything about them changing.',
      'It is worth being precise here, because this is where popular content usually overshoots. A transformation describes where attention and pressure concentrate in a given year. It does not announce an event. Lu does not mean money will arrive; it means the path of least resistance for effort runs in that direction.',
    ],
  },
  {
    heading: 'How it differs from Western astrology',
    paragraphs: [
      'Western astrology works with planets, signs, houses and aspects, and usually reads the moment of birth as a snapshot of the sky. Zi Wei Dou Shu works with a symbolic grid and named stars, and is more explicitly structural: twelve fixed rooms, a fixed cast of stars, and a yearly layer on top.',
      'Practically, this makes Zi Wei readings more concrete about domains — work, money, family — and less concrete about psychology. It also makes them more checkable: the calculation is deterministic, and the interpretation has to point at a star in a palace, or it is not an interpretation of the chart at all.',
    ],
  },
  {
    heading: 'How to read one without being misled',
    paragraphs: [
      'Three habits help. First, ignore any statement that cannot be traced to a star in a palace — “you will meet someone in spring” is not a reading, it is a guess. Second, treat every description as a tendency with a cost, not a verdict: a decisive pattern is also an impatient one. Third, separate the fixed chart from the annual layer; most confusion comes from mixing the two.',
      'A good reading should leave you with something you can act on this month — a habit to keep, a conversation to have, a decision to postpone — and nothing you are supposed to fear.',
    ],
  },
];

const FAQ = [
  {
    question: 'Do I need my exact birth time for Zi Wei Dou Shu?',
    answer:
      'Yes, for a useful chart. The time determines the palace layout and several star placements; an hour of error can move a star into a neighbouring palace. If you only know the date, a chart can still be calculated, but parts of the reading become unreliable.',
  },
  {
    question: 'Is Zi Wei Dou Shu the same as BaZi?',
    answer:
      'No. BaZi (Four Pillars) reads a set of eight characters derived from the birth date and time. Zi Wei Dou Shu builds a twelve-palace grid with named stars. They are different systems with different vocabularies, and they do not always agree.',
  },
  {
    question: 'Can a chart predict what will happen to me?',
    answer:
      'A chart describes tendencies, emphases and trade-offs. It does not specify events, and any reading that does is adding something the system does not contain. This site treats charts as a way to observe patterns, not as forecasts.',
  },
];

export default function WhatIsZiWeiPage() {
  const url = `${SITE}${PATH}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'What is Zi Wei Dou Shu? A plain introduction',
        description:
          'How a Zi Wei Dou Shu chart is built, what the twelve palaces and fourteen main stars mean, and how to read one without exaggeration.',
        inLanguage: 'en',
        mainEntityOfPage: url,
        url,
        author: { '@type': 'Organization', name: 'Zi Wei Insight', url: SITE },
        publisher: { '@type': 'Organization', name: 'Zi Wei Insight', url: SITE },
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
            <span className="current">What is Zi Wei Dou Shu</span>
          </nav>

          <p className="eyebrow">Introduction</p>
          <h1>What is Zi Wei Dou Shu?</h1>
          <div className="guide-meta">
            <span>6 minute read</span>
            <span>Tendencies only, no predictions</span>
          </div>

          <p className="guide-lead">
            Zi Wei Dou Shu is a Chinese system that reads character and timing from the moment and place you were
            born. It draws twelve palaces, places named stars inside them, and reads the pattern.
          </p>
          <p className="guide-lead">
            This page explains how that works — the calculation, the palaces, the stars, and the annual layer — and
            what a reading can and cannot tell you.
          </p>

          {SECTIONS.map((section) => (
            <section className="guide-section" key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((text) => (
                <p key={text.slice(0, 24)}>{text}</p>
              ))}
            </section>
          ))}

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
            Zi Wei Dou Shu is used here for self-reflection and cultural study. Nothing on this site is a
            prediction, a diagnosis or life advice.
          </p>

          <div className="guide-cta">
            <div>
              <p className="eyebrow">Next</p>
              <h2>See your own chart</h2>
              <p>
                Enter your birth date, time and place. The chart is calculated by an open-source engine and shown
                without an account.
              </p>
            </div>
            <Link href="/chart/new" className="btn">
              Get your free chart
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          <nav className="guide-related" aria-label="Related reading">
            <p className="eyebrow">Keep reading</p>
            <ul>
              <li>
                <Link href="/en/free-zi-wei-chart">
                  <span className="nm">Free Zi Wei Dou Shu chart</span>
                  <span className="tt">What you get, and what the reading will not do.</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </article>
    </>
  );
}