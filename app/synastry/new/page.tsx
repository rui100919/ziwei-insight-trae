import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { normalizeLang, type Lang } from '@/lib/i18n';
import { SYNASTRY_META } from '@/lib/synastry/ui-strings';
import Client from './SynastryClient';

/** 壳页：按请求渲染，避免静态缓存长期命中后仍展示旧版表单。 */
export const dynamic = 'force-dynamic';

/** 语言按请求头猜测（用户选择保存在 localStorage，服务端读不到），只用于静态 title/description。 */
async function detectLang(): Promise<Lang> {
  try {
    const h = await headers();
    const accept = h.get('accept-language');
    if (accept) return normalizeLang(accept.split(',')[0]);
  } catch {
    // headers() 在部分渲染上下文不可用，回退默认语言。
  }
  return 'en';
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await detectLang();
  const meta = SYNASTRY_META[lang].form;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: '/synastry/new' },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: '/synastry/new',
      siteName: 'Zi Wei Insight',
      title: meta.title,
      description: meta.description,
    },
  };
}

export default function Page() {
  return <Client />;
}