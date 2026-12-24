import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { seoRobots } from '@/lib/seo';
import { synastryLocale } from '@/lib/synastry/seo';
import { ME_UI } from '@/lib/synastry/ui-me';
import { MeClient } from './MeClient';

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }): Promise<Metadata> {
  const locale = synastryLocale('/synastry/me', (await searchParams).lang, (await headers()).get('accept-language'));
  const ui = ME_UI[locale.lang];
  return {
    title: ui.title,
    description: ui.intro,
    alternates: { canonical: locale.canonical, languages: locale.languages },
    robots: seoRobots(),
  };
}

/** 单人关系模式：合盘的分发入口，先给内容，再要对方资料。 */
export default function SelfPatternPage() {
  return <MeClient />;
}