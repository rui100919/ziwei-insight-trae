/**
 * 合盘文案的多语言底座：七种语言一一对应，缺语言时回退英文。
 * 文案源表：docs/synastry-i18n/source.csv
 */

export const SYNASTRY_LANGS = ['zh', 'en', 'es', 'fr', 'de', 'ja', 'ko'] as const;

export type SynastryLang = (typeof SYNASTRY_LANGS)[number];

export type Copy = Record<SynastryLang, string>;

export function isSynastryLang(value: string): value is SynastryLang {
  return (SYNASTRY_LANGS as readonly string[]).includes(value);
}

/** 非法语言一律回退英文，绝不把空字符串交给页面。 */
export function pickCopy(copy: Copy, lang: string): string {
  const key: SynastryLang = isSynastryLang(lang) ? lang : 'en';
  return copy[key] || copy.en;
}

/** 中文用全角分号、日文用顿号，其余用分号加空格。 */
export function listSeparator(lang: string): string {
  if (lang === 'zh') return '；';
  if (lang === 'ja') return '、';
  return '; ';
}