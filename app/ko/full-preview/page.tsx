import type { Metadata } from 'next';
import { LangProvider } from '@/components/LangProvider';
import Client from '@/app/full-preview/FullPreviewClient';
import SampleDigestLang from '@/components/sample/SampleDigestLang';

/**
 * 韩语样品页的独立路径。
 *
 * 之前韩语样品只有 /full-preview?lang=ko 一种形式，规范地址指回中文页，
 * 搜索引擎不会单独收录，Naver 更是直接拒收带查询参数的地址。
 * 这里给它一条真实路径：标题与描述是韩文的，正文由 LangProvider(initial="ko") 固定成韩语，
 * 服务端再渲染一段真实的韩语样例解读，让爬虫不执行 JS 也能读到内容。
 */
/**
 * 标题用 absolute 绕过根布局的 " · Zi Wei Insight" 后缀，保证渲染出的 <title> 在 Naver 40 以内。
 * 当前：title 37，description 72。
 */
export const metadata: Metadata = {
  title: { absolute: '자미두수 해석 예시 · 십이궁 전체 보기' },
  description: '십이궁을 궁마다 풀어 쓴 자미두수 해석 예시와 대운까지 무료로 확인하세요.',
  alternates: {
    canonical: '/ko/full-preview',
    languages: { ko: '/ko/full-preview', 'x-default': '/full-preview' },
  },
  robots: { index: true, follow: true },
  keywords: ['자미두수', '자미두수 해석', '자미두수 예시', '명반 해석', '자미두수 대운'],
  twitter: {
    card: 'summary_large_image',
    title: '자미두수 해석 예시 · 십이궁 전체 보기',
    description: '십이궁을 궁마다 풀어 쓴 자미두수 해석 예시를 무료로 확인하세요.',
  },
  openGraph: {
    type: 'website',
    url: '/ko/full-preview',
    siteName: 'Zi Wei Insight',
    locale: 'ko_KR',
    title: '자미두수 해석 예시 · 십이궁 전체 보기',
    description: '십이궁을 궁마다 풀어 쓴 자미두수 해석 예시와 대운까지 무료로 확인하세요.',
  },
};

/** 与中文样品页一致：按请求渲染，避免旧壳被长期缓存。 */
export const dynamic = 'force-dynamic';

export default function KoreanFullPreviewPage() {
  return (
    <LangProvider initial="ko">
      <Client digest={<SampleDigestLang lang="ko" />} />
    </LangProvider>
  );
}