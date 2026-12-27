import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FirstChartExample } from '@/components/FirstChartExample';
import { UnknownBirthTimeExample } from '@/components/UnknownBirthTimeExample';
import { EN_ARTICLES, articleJsonLd, articleMetadata, articlePath, getEnArticle } from '@/lib/en';

/** 文末 CTA 按主题直达对应功能页，避免所有英文稿都回到首页。 */
const CTA_BY_SLUG: Record<string, { title: string; body: string; label: string; href: string }> = {
  'twelve-palaces': {
    title: 'See your own twelve palaces',
    body: 'Enter your birth date, time and place for a free chart. One palace is free to read in full — no account needed.',
    label: 'Get your free chart',
    href: '/chart/new?lang=en',
  },
  'four-transformations': {
    title: 'Find your four transformations',
    body: 'Your birth details produce a free chart with the four transformations marked, palace by palace.',
    label: 'Get your free chart',
    href: '/chart/new?lang=en',
  },
  'how-to-read-a-zi-wei-chart': {
    title: 'Read a chart you already have',
    body: 'Choose a Chinese or English chart image, confirm one major star in Life, and read its free explanation.',
    label: 'Read a chart screenshot',
    href: '/en/read-chart-screenshot',
  },
  'unknown-birth-time': {
    title: 'Compare possible birth hours for free',
    body: 'Choose Birth time uncertain in the chart form. View the fixed facts and compare candidate times, without choosing an assumed hour.',
    label: 'Compare birth hours',
    href: '/chart/new?lang=en',
  },
  'zi-wei-vs-bazi': {
    title: 'Compare on your own chart',
    body: 'Enter your birth details for a free Zi Wei chart, then see where the four pillars differ.',
    label: 'Get your free chart',
    href: '/chart/new?lang=en',
  },
  '2027-zi-wei-forecast': {
    title: 'See 2027 on your own chart',
    body: 'Preview a full sample report first, or generate your own chart and read the 2027 year palace.',
    label: 'Preview a full report',
    href: '/full-preview?lang=en',
  },
};

const DEFAULT_CTA = {
  title: 'Read it against your own chart',
  body: 'Enter your birth date, time and place for a free chart and basic preview. No account is needed to start.',
  label: 'Get your free chart',
  href: '/chart/new?lang=en',
};


const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

/** 五个英文长尾页走同一套模板：内容在 lib/en 里，这里只负责渲染与元数据。 */
export function generateStaticParams() {
  return EN_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getEnArticle(slug);
  if (!article) return {};
  return articleMetadata(article);
}

export default async function EnArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getEnArticle(slug);
  if (!article) notFound();

  const path = articlePath(article);
  const cta = CTA_BY_SLUG[article.slug] ?? DEFAULT_CTA;
  const isFirstChart = slug === 'how-to-read-a-zi-wei-chart';
  const isUnknownTime = slug === 'unknown-birth-time';
  const related = article.related
    .map((slug) => getEnArticle(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(article, SITE, path)) }}
      />
      <article className="guide" lang="en">
        <div className="guide-inner">
          <nav className="guide-crumb" aria-label="Breadcrumb">
            <Link href="/en">English</Link>
            <span aria-hidden="true">/</span>
            <span className="current">{article.name}</span>
          </nav>

          <p className="eyebrow">{article.eyebrow}</p>
          <h1>{article.title}</h1>
          <div className="guide-meta">
            <span>{article.readMinutes} minute read</span>
            <span>Tendencies only, no predictions</span>
          </div>

          {article.lead.map((text) => (
            <p className="guide-lead" key={text.slice(0, 24)}>
              {text}
            </p>
          ))}

          {isFirstChart && (
            <>
              <FirstChartExample />
              <div className="guide-screen-cta">
                <Link className="btn" href="/en/read-chart-screenshot">Try the free screenshot reader</Link>
              </div>
            </>
          )}

          {isUnknownTime && (
            <>
              <div className="guide-screen-cta">
                <Link className="btn" href="/chart/new?lang=en">Compare birth hours for free</Link>
              </div>
              <UnknownBirthTimeExample />
            </>
          )}

          {article.sections.map((section) => (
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
              {article.faq.map((item) => (
                <div className="guide-faq-item" key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="digest-note">
            {isFirstChart || isUnknownTime ? 'For reference only. ' : ''}Zi Wei Dou Shu is used here for self-reflection and cultural study. Nothing on this site is a
            prediction, a diagnosis or life advice.
          </p>

          <div className="guide-cta">
            <div>
              <p className="eyebrow">Next</p>
              <h2>{cta.title}</h2>
              <p>{cta.body}</p>
            </div>
            <Link href={cta.href} className="btn">
              {cta.label}
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          {related.length > 0 && (
            <nav className="guide-related" aria-label="Related reading">
              <p className="eyebrow">Keep reading</p>
              <ul>
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={articlePath(item)}>
                      <span className="nm">{item.name}</span>
                      <span className="tt">{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </article>
    </>
  );
}