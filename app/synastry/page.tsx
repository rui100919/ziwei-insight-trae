import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { synastryLocale } from '@/lib/synastry/seo';
import { SYNASTRY_META } from '@/lib/synastry/ui-strings';
import { seoRobots } from '@/lib/seo';
import SynastryLanding from './SynastryLanding';

type PageProps = { searchParams: Promise<{ lang?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const locale = synastryLocale('/synastry', (await searchParams).lang, (await headers()).get('accept-language'));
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

/** Keep the historical URL language-adaptive; locale-specific URLs are explicit. */
export default async function SynastryLandingPage({ searchParams }: PageProps) {
  const locale = synastryLocale('/synastry', (await searchParams).lang, (await headers()).get('accept-language'));
  return <SynastryLanding initialLang={locale.lang} explicit={locale.explicit} />;
}
