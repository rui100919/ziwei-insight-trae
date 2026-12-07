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
export const metadata: Metadata = {
  title: '자미두수 명반 무료 만들기 · 회원가입 없이',
  description:
    '생년월일, 출생 시간, 출생지를 입력하면 오픈소스 엔진으로 자미두수 명반을 계산해 드립니다. 회원가입 없이 열두 궁과 주성을 무료로 확인할 수 있습니다.',
  alternates: {
    canonical: '/ko/chart/new',
    languages: { ko: '/ko/chart/new', 'x-default': '/chart/new' },
  },
  robots: { index: true, follow: true },
  keywords: ['자미두수', '자미두수 명반', '무료 명반', '자미두수 무료', '명반 만들기'],
  twitter: {
    card: 'summary_large_image',
    title: '자미두수 명반 무료 만들기 · 회원가입 없이',
    description: '생년월일과 출생지만 입력하면 무료로 자미두수 명반을 계산합니다.',
  },
  openGraph: {
    type: 'website',
    url: '/ko/chart/new',
    siteName: 'Zi Wei Insight',
    locale: 'ko_KR',
    title: '자미두수 명반 무료 만들기 · 회원가입 없이',
    description: '생년월일과 출생지만 입력하면 무료로 자미두수 명반을 계산합니다.',
  },
};

export default function KoreanNewChartPage() {
  return (
    <LangProvider initial="ko">
      <Client />
    </LangProvider>
  );
}