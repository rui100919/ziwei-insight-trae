import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { seoRobots } from '@/lib/seo';
import { synastryLocale } from '@/lib/synastry/seo';
import { SYNASTRY_META } from '@/lib/synastry/ui-strings';
import Client from './SynastryClient';
import { isSynastryCheckoutEnabled } from '@/lib/dodo';

/** 壳页：按请求渲染，避免静态缓存长期命中后仍展示旧版表单。 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }): Promise<Metadata> {
  const locale = synastryLocale('/synastry/new', (await searchParams).lang, (await headers()).get('accept-language'));
  const meta = SYNASTRY_META[locale.lang].form;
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

export default function Page() {
  // 收款开关在服务端读取（非 NEXT_PUBLIC），关闭时只展示「暂未开放」提示；
  // 真正的拦截在 /api/dodo/checkout，前端隐藏按钮不构成防护。
  return <Client checkoutOpen={isSynastryCheckoutEnabled()} />;
}