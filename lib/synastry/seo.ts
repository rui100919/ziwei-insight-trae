import { isLang, LANG_META, SUPPORTED_LANGS } from '@/lib/i18n';
import { SITE_URL, resolveLang } from '@/lib/seo';

/** Legacy URL follows browser language; explicit locale addresses are self-canonical. */
export function synastryLocale(path: string, query: unknown, accept: string | null) {
  const raw = Array.isArray(query) ? query[0] : query;
  const explicit = isLang(raw);
  const firstSupported = (accept || '').split(',').map((v) => v.trim().split(';')[0].split('-')[0].toLowerCase()).find(isLang);
  const lang = resolveLang(raw, firstSupported || 'en');
  const base = `${SITE_URL}${path}`;
  const languages: Record<string, string> = {};
  for (const item of SUPPORTED_LANGS) languages[LANG_META[item].htmlLang] = `${base}?lang=${item}`;
  languages['x-default'] = base;
  return { lang, explicit, canonical: explicit ? `${base}?lang=${lang}` : base, languages };
}
