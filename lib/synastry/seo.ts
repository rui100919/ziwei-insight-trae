import { isLang } from '@/lib/i18n';
import { langAlternates, langUrl } from '@/lib/seo';

/**
 * /synastry 这一组的语言口径：无参数固定中文，不再跟随 Accept-Language，
 * 避免同一路径因 UA 不同输出多份内容、让参数变体互相稀释。
 * canonical 与 hreflang 收敛为同一套：中文 → base，其余语言 → base?lang=xx，x-default → base。
 */
export function synastryLocale(path: string, query: unknown) {
  const raw = Array.isArray(query) ? query[0] : query;
  const explicit = isLang(raw);
  const lang = isLang(raw) ? raw : 'zh';
  return { lang, explicit, canonical: langUrl(path, lang), languages: path === '/synastry' ? {...langAlternates(path), 'zh-Hant':langUrl('/zh-hant/synastry','zh')} : langAlternates(path) };
}
