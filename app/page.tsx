import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Home } from './_home';

/**
 * 根路径是 hreflang 的 x-default 入口，英文搜索结果里展示的就是这条 title。
 * 之前按 Accept-Language 猜语言，爬虫不带该请求头时会回落到中文标题，拉低英文点击率，
 * 所以这里固定英文；/en、/es、/ko 各有自己的静态元数据，保持各自语言。
 * 正文语言仍由客户端 <Home /> 按 localStorage / 浏览器语言实时渲染，不受影响。
 */
export function generateMetadata(): Metadata {
  return {
    title: t('en', 'pageIndexTitle'),
    description: t('en', 'pageIndexDesc'),
    alternates: {
      canonical: '/',
      languages: { ko: '/ko', en: '/en', es: '/es', 'x-default': '/' },
    },
  };
}

export default function Page() {
  return <Home />;
}
