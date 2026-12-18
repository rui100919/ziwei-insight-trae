import type { Metadata } from 'next';
import { LANG_META, isLang, type Lang } from '@/lib/i18n';

/** 站点根地址（不带尾斜杠）。 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/**
 * 只有正式域名允许被抓取与索引。
 * 预览环境（Railway preview 等）域名不同，一律 noindex + robots 全禁，
 * 避免预览页被搜索引擎收录后与正式站抢同一批关键词。
 */
export const IS_PUBLIC_SITE = SITE_URL === 'https://ziwei-insight.com';

export function seoRobots(): Metadata['robots'] {
  return IS_PUBLIC_SITE ? { index: true, follow: true } : { index: false, follow: false };
}

/** 内容随 ?lang= 变化的页面（排盘页、样品页）支持的语言。 */
const QUERY_LANGS: Lang[] = ['zh', 'en', 'es', 'fr', 'de', 'ja', 'ko'];

/** 某语言下该路径的规范地址：中文不带参数，其余语言用 ?lang=。 */
export function langUrl(path: string, lang: Lang): string {
  return lang === 'zh' ? `${SITE_URL}${path}` : `${SITE_URL}${path}?lang=${lang}`;
}

/** hreflang 集群：每种语言一个地址，x-default 指向中文版。 */
export function langAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const lang of QUERY_LANGS) languages[LANG_META[lang].htmlLang] = langUrl(path, lang);
  languages['x-default'] = `${SITE_URL}${path}`;
  return languages;
}

/** 服务端确定语言：?lang= 优先，其次 Accept-Language 的主语言，最后中文。 */
export function resolveLang(query: unknown, accept: string | null): Lang {
  const raw = Array.isArray(query) ? query[0] : query;
  if (isLang(raw)) return raw;
  const first = (accept || '').split(',')[0]?.trim().slice(0, 2).toLowerCase();
  if (isLang(first)) return first;
  return 'zh';
}
