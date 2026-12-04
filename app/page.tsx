import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { t, normalizeLang, type Lang } from '@/lib/i18n';
import { Home } from './_home';

/**
 * 服务端只能依据请求头猜测语言（用户选择保存在 localStorage，服务端读不到），
 * 用于生成静态 <title>/<description>；正文的实时多语言由客户端 <Home /> 通过 useLang() 渲染。
 */
async function detectLang(): Promise<Lang> {
  try {
    const h = await headers();
    const accept = h.get('accept-language');
    if (accept) return normalizeLang(accept.split(',')[0]);
  } catch {
    // headers() 在某些渲染上下文不可用时回退默认语言。
  }
  return 'zh';
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await detectLang();
  return {
    title: t(lang, 'pageIndexTitle'),
    description: t(lang, 'pageIndexDesc'),
    alternates: { canonical: '/' },
  };
}

/**
 * 首屏的社交证明只用真实数据：库里已生成的解读份数。
 * 取不到就返回 null，前端整行不渲染——宁可不显示，也不写假数字。
 */
async function readReportCount(): Promise<number | null> {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base || !key) return null;
  try {
    const res = await fetch(`${base}/rest/v1/reports?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: 'count=exact', Range: '0-0' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const total = Number((res.headers.get('content-range') || '').split('/')[1]);
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const reportCount = await readReportCount();
  return <Home reportCount={reportCount} />;
}
