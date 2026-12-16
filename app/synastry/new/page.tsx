import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { normalizeLang, type Lang } from '@/lib/i18n';
import { SYNASTRY_META } from '@/lib/synastry/ui-strings';
import Client from './SynastryClient';
import { isSynastryCheckoutEnabled } from '@/lib/dodo';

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
  // 收款开关在服务端读取（非 NEXT_PUBLIC），关闭时只展示「暂未开放」提示；
  // 真正的拦截在 /api/dodo/checkout，前端隐藏按钮不构成防护。
  return <Client checkoutOpen={isSynastryCheckoutEnabled()} />;
}