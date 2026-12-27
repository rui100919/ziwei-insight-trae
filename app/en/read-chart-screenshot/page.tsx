import type { Metadata } from 'next';
import Link from 'next/link';
import { ScreenshotReaderFrame } from '@/components/ScreenshotReaderFrame';
import { seoRobots } from '@/lib/seo';

const PATH = '/en/read-chart-screenshot';
const TITLE = 'Zi Wei Dou Shu Chart Screenshot Reader';
const DESCRIPTION = 'Read your Zi Wei Dou Shu chart screenshot in English. Choose a Chinese or English image, confirm a Life Palace major star, and get a free explanation.';

export const metadata: Metadata = {
  title: TITLE, description: DESCRIPTION, robots: seoRobots(),
  alternates: { canonical: PATH, languages: { en: PATH, 'zh-CN': '/read-chart-screenshot' } },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const EXAMPLES = [
  { label: 'English', palace: 'Life Palace', star: 'Ju Men', lang: 'en' },
  { label: '简体中文', palace: '命宫', star: '巨门', lang: 'zh-Hans' },
  { label: '繁體中文', palace: '命宮', star: '巨門', lang: 'zh-Hant' },
] as const;

export default function ReadChartScreenshotPage() {
  return (
    <article className="guide" lang="en">
      <div className="guide-inner">
        <nav className="guide-crumb" aria-label="Breadcrumb">
          <Link href="/en">English</Link><span aria-hidden="true">/</span><span className="current">Screenshot reader</span>
        </nav>
        <p className="eyebrow">Free tool · No account</p>
        <h1>Read a Zi Wei Dou Shu chart screenshot in plain English.</h1>
        <p className="guide-lead">
          Already have a chart from another site? Choose its image, select the Life Palace box and confirm one major star. The tool gives a brief, free explanation without recalculating the chart.
        </p>
        <div className="guide-screen-cta">
          <a className="btn" href="#free-screenshot-reader">Try the free screenshot reader</a>
          <Link className="btn-ghost" href="/en/how-to-read-a-zi-wei-chart">Learn to read a chart</Link>
        </div>
        <figure className="mx-0 my-6 rounded-xl border border-[#8d7956] bg-[#101725] p-3 text-[#e3dfd0] sm:p-5">
          <figcaption className="mb-3 text-sm leading-relaxed">
            <strong className="block text-base text-[#f6deb0]">Same fictional Life Palace, three writing systems</strong>
            These sample crops all contain the same star. Choose the matching screenshot language below.
          </figcaption>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
            {EXAMPLES.map((item) => (
              <div key={item.lang} className="min-w-0 rounded-md border border-[#b9ab8d] bg-[#faf6eb] p-2 text-[#30291d] sm:p-3">
                <p className="text-[11px] text-[#675b47]" lang={item.lang}>{item.label}</p>
                <div className="mt-2 border border-[#b9ab8d] p-1.5 sm:p-2" lang={item.lang}>
                  <strong className="block text-xs sm:text-sm">{item.palace}</strong>
                  <span className="mt-1 block text-sm sm:text-base">{item.star}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed"><strong className="text-[#f6deb0]">Life Palace → Ju Men.</strong> In the reader, confirm Ju Men before choosing “Explain this placement”.</p>
        </figure>
        <section aria-labelledby="free-screenshot-reader" className="mt-6">
          <h2 id="free-screenshot-reader" className="mb-2 scroll-mt-24 text-xl text-[#f6deb0]">Try the interactive screenshot reader</h2>
          <p className="mb-4 text-sm leading-relaxed text-[#b9c4d6]">Your image and recognised text stay in your browser. The on-device recognition files download on first use. PNG, JPG or WebP, up to 10 MB.</p>
          <ScreenshotReaderFrame />
        </section>
        <section className="guide-section">
          <h2>How to read a Chinese or English chart image</h2>
          <ol className="mt-4 grid list-decimal gap-3 pl-5 text-sm leading-relaxed text-[#e3dfd0] sm:text-base">
            <li>Choose English, 简体中文 or 繁體中文 in “Screenshot text”. Click “Load the fictional sample” for a practice run, or select your own image.</li>
            <li>If the image shows all twelve palaces, click “Select the Life box”. Tap two opposite corners of the box labelled Life, Core Self, Ming Gong, 命宫 or 命宮. Keep the label and star names visible.</li>
            <li>Click “Read the image”. The browser attempts to identify a supported major star. If no confident suggestion appears, crop closer or select the visible star manually.</li>
            <li>Compare the suggestion with the original chart. Choose one confirmed major star in Life and click “Explain this placement”. You will see a short plain-English reflection and question.</li>
          </ol>
        </section>
        <section className="guide-section">
          <h2>What you can read, and what you cannot</h2>
          <p>The English sample shows Ju Men; in simplified and traditional Chinese this is 巨门 or 巨門. A possible reading concerns asking questions before accepting an unclear task. Asking can uncover missing assumptions, but too many follow-ups may slow a decision. This is one reflection prompted by one star.</p>
          <p>The tool recognises supported major-star names written in simplified Chinese, traditional Chinese or English pinyin. It does not automate a full twelve-palace interpretation, restore missing birth data, or identify every star and transformation. If your Life Palace is empty, do not choose an unrelated star just to get an answer.</p>
          <p>Image quality, layout and text size affect recognition. A suggestion can be wrong. If the reader cannot finish or the text is ambiguous, check the screenshot yourself and use the manual selection when you can identify a star.</p>
          <p className="text-sm text-[#b9c4d6]">For reference only. Interpretations are based on a traditional cultural framework, not scientific predictions, diagnoses or advice.</p>
        </section>
        <nav className="guide-related" aria-label="Next steps">
          <p className="eyebrow">Keep reading</p>
          <ul>
            <li><Link href="/en/how-to-read-a-zi-wei-chart"><span className="nm">Step-by-step chart guide</span><span className="tt">See a twelve-palace example and read your first placement.</span></Link></li>
            <li><Link href="/en/unknown-birth-time"><span className="nm">Birth time uncertain?</span><span className="tt">Use candidate hours to compare possible charts before recalculating.</span></Link></li>
          </ul>
        </nav>
        <section className="guide-section">
          <h2>Go beyond one box</h2>
          <p>For a complete chart, use the free calculator with your birth details or preview a fictional full report first. The full personalised report is a separate paid option.</p>
          <nav className="guide-screen-cta" aria-label="Chart and report">
            <Link className="btn" href="/chart/new?lang=en">Make my free chart</Link>
            <Link className="btn-ghost" href="/full-preview?lang=en">Preview a full report</Link>
          </nav>
        </section>
      </div>
    </article>
  );
}
