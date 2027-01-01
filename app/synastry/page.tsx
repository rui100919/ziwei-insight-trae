import type { Metadata } from 'next';
import { synastryLocale } from '@/lib/synastry/seo';
import { SYNASTRY_META } from '@/lib/synastry/ui-strings';
import { seoRobots } from '@/lib/seo';
import SynastryLanding from './SynastryLanding';

type PageProps = { searchParams: Promise<{ lang?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const locale = synastryLocale('/synastry', (await searchParams).lang);
  const meta = SYNASTRY_META[locale.lang].landing;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: locale.canonical, languages: locale.languages },
    robots: seoRobots(),
    openGraph: {
      type: 'website',
      url: locale.canonical,
      siteName: 'Zi Wei Insight',
      title: meta.title,
      description: meta.description,
    },
  };
}

/** 无参数固定中文；只有 ?lang=xx 才切语言，首屏与爬虫看到的都是同一份中文。 */
export default async function SynastryLandingPage({ searchParams }: PageProps) {
  const locale = synastryLocale('/synastry', (await searchParams).lang);
  return <><SynastryLanding initialLang={locale.lang} explicit={locale.explicit} /><p style={{textAlign:'center',padding:16}}><a href="/zh-hant/synastry" lang="zh-Hant">繁體中文 · 免費雙人合盤</a></p></>;
}
