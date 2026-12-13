import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { normalizeLang, type Lang } from '@/lib/i18n';
import { ME_UI } from '@/lib/synastry/ui-me';
import { MeClient } from './MeClient';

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
  const ui = ME_UI[lang];
  return {
    title: `${ui.title} · Zi Wei Insight`,
    description: ui.intro,
    alternates: { canonical: '/synastry/me' },
    robots: { index: true, follow: true },
  };
}

/** 单人关系模式：合盘的分发入口，先给内容，再要对方资料。 */
export default function SelfPatternPage() {
  return <MeClient />;
}