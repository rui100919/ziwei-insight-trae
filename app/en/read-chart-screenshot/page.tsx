import type { Metadata } from 'next';
import Link from 'next/link';
import { ScreenshotReaderFrame } from '@/components/ScreenshotReaderFrame';
import { seoRobots } from '@/lib/seo';

const PATH = '/en/read-chart-screenshot';
const TITLE = 'Read a Zi Wei Dou Shu Chart Screenshot';
const DESCRIPTION = 'Already have a Zi Wei Dou Shu chart? Select a Chinese or English screenshot, check the star in your Life Palace, and read one plain-English interpretation for free. No sign-up.';

export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, robots: seoRobots(),
  alternates: { canonical: PATH, languages: { en: PATH, 'zh-CN': '/read-chart-screenshot' } },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export default function ReadChartScreenshotPage() {
  return (
    <article className="guide">
      <div className="guide-inner">
        <nav className="guide-crumb" aria-label="Breadcrumb">
          <Link href="/en">English</Link><span aria-hidden="true">/</span><span className="current">Screenshot reader</span>
        </nav>
        <p className="eyebrow">Free tool · No account</p>
        <h1>Upload a chart screenshot. Make sense of your Life Palace.</h1>
        <p className="guide-lead">
          Try a fictional sample or choose a screenshot from another site. Select the Life box and check the major star before reading it in plain English.
        </p>
        <p className="mb-5 text-sm text-[#b9c4d6]">Your image and its text stay in your browser. Supports simplified Chinese, traditional Chinese and English with pinyin star names.</p>
        <ScreenshotReaderFrame />
        <section className="guide-section">
          <h2>Go beyond one box</h2>
          <p>This is a quick reading of one confirmed placement, not a full chart reading. See what a full plain-English report looks like before entering your birth details.</p>
          <p className="text-sm text-[#b9c4d6]">Chart interpretations are for cultural study and reflection, not predictions or advice.</p>
        </section>
        <nav className="guide-screen-cta" aria-label="Next steps">
          <Link className="btn" href="/full-preview?lang=en">Preview a full report</Link>
          <Link className="btn-ghost" href="/chart/new?lang=en">Make my free chart</Link>
        </nav>
      </div>
    </article>
  );
}

