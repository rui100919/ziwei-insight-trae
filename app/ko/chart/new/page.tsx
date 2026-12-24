import type { Metadata } from 'next';
import { LangProvider } from '@/components/LangProvider';
import Client from '@/app/chart/new/ChartNewClient';

/**
 * 韩语排盘页的独立路径。
 *
 * 之前韩语版排盘页只有 /chart/new?lang=ko 一种形式，规范地址指回中文版，
 * 搜索引擎不会单独收录，韩语的排盘类搜索词也就没有落地页。
 * 这里给它一条真实路径：标题与描述是韩文的，正文由 LangProvider(initial="ko") 固定成韩语。
 */
/**
 * 标题用 absolute 绕过根布局的 " · Zi Wei Insight" 后缀，保证渲染出的 <title> 在 Naver 40 以内。
 * 当前：title 33，description 75。
 */
export const metadata: Metadata = {
  title: { absolute: '자미두수 사주 명반, 무료로 만들기' },
  description: '생년월일과 출생지만 넣으면 무료 자미두수 명반이 나와요. 가입은 필요 없어요.',
  alternates: {
    canonical: '/ko/chart/new',
    languages: { ko: '/ko/chart/new', 'x-default': '/chart/new' },
  },
  robots: { index: true, follow: true },
  keywords: ['자미두수', '자미두수 명반', '무료 명반', '자미두수 무료', '명반 만들기'],
  twitter: {
    card: 'summary_large_image',
    title: '자미두수 사주 명반, 무료로 만들기',
    description: '생년월일과 출생지만 넣으면 무료로 자미두수 명반을 계산합니다.',
  },
  openGraph: {
    type: 'website',
    url: '/ko/chart/new',
    siteName: 'Zi Wei Insight',
    locale: 'ko_KR',
    title: '자미두수 사주 명반, 무료로 만들기',
    description: '생년월일과 출생지만 넣으면 무료 자미두수 명반이 나와요. 가입은 필요 없어요.',
  },
};

export default function KoreanNewChartPage() {
  return (
    <LangProvider initial="ko">
      <Client />
    </LangProvider>
  );
}