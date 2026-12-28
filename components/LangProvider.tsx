'use client';

import {usePathname} from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isLang, LANG_META, normalizeLang, type Lang } from '@/lib/i18n';

type Ctx = { lang: Lang; setLang: (l: Lang) => void };
const LanguageContext = createContext<Ctx>({ lang: 'zh', setLang: () => {} });

export function LangProvider({ children, initial }: { children: ReactNode; initial?: Lang }) {
  const pathname = usePathname();
  const [lang, setLangState] = useState<Lang>(initial ?? 'zh');

  useEffect(() => {
    // 由路由固定语言的页面（如 /ko/chart/new）以路由为准，不再被查询参数或浏览器语言覆盖。
    if (initial) {
      window.localStorage.setItem('zw-lang', initial);
      return;
    }
    // ?lang=ko 这类显式链接优先（/ko、/en 落地页与站外分享都用它），
    // 记进本地后，后续页面就不必再带参数。
    const fromQuery = new URLSearchParams(window.location.search).get('lang');
    if (isLang(fromQuery)) {
      window.localStorage.setItem('zw-lang', fromQuery);
      setLangState(fromQuery);
      return;
    }
    const saved = window.localStorage.getItem('zw-lang');
    if (isLang(saved)) { setLangState(saved); return; }
    // 没有手动选择过时，按浏览器语言列表的第一个受支持主语言显示。
    const browser = navigator.languages?.length ? navigator.languages : [navigator.language];
    const detected = browser.map((item) => item.toLowerCase().split('-')[0]).find(isLang);
    setLangState(detected ?? normalizeLang(navigator.language));
  }, [initial]);

  useEffect(() => {
    if (!/^\/synastry(?:\/new|\/me)?$/.test(pathname)) return;
    const query = new URLSearchParams(window.location.search).get('lang');
    setLangState(isLang(query) ? query : 'zh');
  }, [pathname]);

  // 切语言时同步 <html lang>，屏幕阅读器和浏览器翻译都依赖它。
  useEffect(() => {
    document.documentElement.lang = LANG_META[lang].htmlLang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('zw-lang', l);
  };

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
