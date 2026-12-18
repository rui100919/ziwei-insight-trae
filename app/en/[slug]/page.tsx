import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FirstChartExample } from '@/components/FirstChartExample';
import { EN_ARTICLES, articleJsonLd, articleMetadata, articlePath, getEnArticle } from '@/lib/en';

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
  const isFirstChart = slug === 'how-to-read-a-zi-wei-chart';
  const related = article.related
    .map((slug) => getEnArticle(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(article, SITE, path)) }}
      />
      <article className="guide">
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
                <Link className="btn-ghost" href="/en/read-chart-screenshot">Use your own chart screenshot</Link>
              </div>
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
            Zi Wei Dou Shu is used here for self-reflection and cultural study. Nothing on this site is a
            prediction, a diagnosis or life advice.
          </p>

          <div className="guide-cta">
            <div>
              <p className="eyebrow">Next</p>
              <h2>Read it against your own chart</h2>
              <p>
                Enter your birth date, time and place for a free chart and basic preview. No account is needed to start.
              </p>
            </div>
            <Link href="/chart/new?lang=en" className="btn">
              Get your free chart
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