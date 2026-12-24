'use client';

import { useRouter } from 'next/navigation';
import { LANG_META, SUPPORTED_LANGS, type Lang } from '@/lib/i18n';
import { useLang } from './LangProvider';

/**
 * 语言切换。
 * compact：手机导航里只显示短代码（中文 / EN / DE …），
 * 避免「Español」这种长选项把胶囊撑宽、挤掉旁边的 CTA。
 */
export function LanguageSwitcher({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const { lang, setLang } = useLang();
  const router = useRouter();

  function change(next: Lang) {
    setLang(next);
    // 服务端样例按 ?lang= 输出（如 /full-preview?lang=fr）。地址里带了这个参数时，
    // 同步改掉并刷新一次服务端内容，避免正文已经换了语言、样例还停在上一种。
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    // Fixed-language landing and Korean alias routes need navigation, not merely
    // changing the header dropdown; otherwise the main body stays in its old language.
    if (/^\/(en|es|ko)\/?$/.test(url.pathname)) {
      url.pathname = ['en', 'es', 'ko'].includes(next) ? `/${next}` : '/';
      if (url.pathname === '/') url.searchParams.set('lang', next);
      else url.searchParams.delete('lang');
      router.push(url.pathname + url.search + url.hash);
      return;
    }
    if (/^\/ko\/(chart\/new|full-preview)\/?$/.test(url.pathname)) {
      url.pathname = url.pathname.replace(/^\/ko/, '');
      url.searchParams.set('lang', next);
      router.push(url.pathname + url.search + url.hash);
      return;
    }
    if (!url.searchParams.has('lang') && !/^\/synastry(?:\/new|\/me)?$/.test(url.pathname)) return;
    url.searchParams.set('lang', next);
    window.history.replaceState(null, '', url.toString());
    router.refresh();
  }

  return (
    <select
      value={lang}
      onChange={(event) => change(event.target.value as Lang)}
      aria-label="Language"
      className={`cursor-pointer rounded-lg bg-transparent px-2 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink ${className}`}
    >
      {SUPPORTED_LANGS.map((item) => (
        <option key={item} value={item}>{compact ? LANG_META[item].short : LANG_META[item].name}</option>
      ))}
    </select>
  );
}
