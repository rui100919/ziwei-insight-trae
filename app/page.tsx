import type { Metadata } from 'next';
import { Home } from './_home';

/**
 * 根路径是 hreflang 的 x-default 入口，英文搜索结果里展示的就是这条 title。
 * 之前按 Accept-Language 猜语言，爬虫不带该请求头时会回落到中文标题，拉低英文点击率，
 * 所以这里固定英文；/en、/es、/ko 各有自己的静态元数据，保持各自语言。
 * 正文语言仍由客户端 <Home /> 按 localStorage / 浏览器语言实时渲染，不受影响。
 *
 * 文案按 Naver Search Advisor 的「页面标题 40 / 页面描述 80」上限写，且按它的算法计宽：
 * 汉字、假名、韩文各算 2，拉丁字母、数字、空格、标点各算 1。
 * 当前：title 37，description 76。改动前请先按同一算法数一遍。
 */
export function generateMetadata(): Metadata {
  return {
    title: 'Zi Wei Dou Shu Chart · Zi Wei Insight',
    description: 'Computed by an open-source engine, read plainly. No sign-up, no predictions.',
    alternates: {
      canonical: '/',
      languages: { ko: '/ko', en: '/en', es: '/es', 'x-default': '/' },
    },
    // 与上面的短文案保持一致，避免分享卡片继续沿用根布局里的中文默认值。
    openGraph: {
      type: 'website',
      siteName: 'Zi Wei Insight',
      url: '/',
      locale: 'en_US',
      title: 'Zi Wei Dou Shu Chart · Zi Wei Insight',
      description: 'Computed by an open-source engine, read plainly. No sign-up, no predictions.',
    },
  };
}

export default function Page() {
  return <Home />;
}
