import {HomeIntro} from '@/components/Explore';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SampleExcerpts } from '@/components/SampleExcerpts';
import { ReportComparison } from '@/components/ReportComparison';
import { TRUST_COPY } from '@/lib/trust-copy';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

/**
 * 标题用 absolute 绕过根布局的 " · Zi Wei Insight" 后缀：Naver 只按最终渲染的 <title> 计宽，
 * 韩文每字算 2，加上后缀就超 40。当前：title 34，description 70。
 */
export const metadata: Metadata = {
  title: { absolute: '자미두수 명반으로 사주와 궁합 읽기' },
  description: '무료 자미두수 명반으로 사주와 궁합을 가입 없이, 예언 없이 읽어 보세요.',
  alternates: {
    canonical: '/ko',
    languages: { ko: '/ko', en: '/en', es: '/es', 'x-default': '/' },
  },
  openGraph: {
    type: 'website',
    url: '/ko',
    siteName: 'Zi Wei Insight',
    locale: 'ko_KR',
    title: '자미두수 명반으로 사주와 궁합 읽기',
    description: '무료 자미두수 명반으로 사주와 궁합을 가입 없이, 예언 없이 읽어 보세요.',
  },
  twitter: {
    card: 'summary_large_image',
    title: '자미두수 명반으로 사주와 궁합 읽기',
    description: '무료 자미두수 명반으로 사주와 궁합을 가입 없이 읽어 보세요.',
  },
};

const POINTS = [
  {
    idx: '01',
    title: '회원가입 없이 무료',
    body: '생년월일과 태어난 곳을 입력하면 명반이 바로 나와요. 이메일도, 전화번호도, 소셜 로그인도 요구하지 않습니다.',
  },
  {
    idx: '02',
    title: '누가 계산해도 같은 명반',
    body: '명반은 오픈소스 엔진이 계산해요. 같은 출생 정보라면 언제나 같은 명반이 나오고, 이야기에 맞춰 손으로 그리지 않습니다.',
  },
  {
    idx: '03',
    title: '예언하지 않아요',
    body: '해석은 성향과 선택의 갈림길을 설명할 뿐, 앞으로 무슨 일이 생긴다고 말하지 않아요. 의료·법률·재무 조언도 하지 않습니다.',
  },
];

export default function KoreanHome() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Zi Wei Insight',
    url: `${SITE}/ko`,
    inLanguage: 'ko',
    description:
      '오픈소스 엔진으로 계산하는 무료 자미두수 명반과, 명반 안의 사실만 다루는 해석.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeIntro lang="ko">
          <nav className="guide-crumb" aria-label="Breadcrumb">
            <Link href="/">中文</Link>
            <span aria-hidden="true">/</span>
            <Link href="/en">English</Link>
            <span aria-hidden="true">/</span>
            <span className="current">한국어</span>
          </nav>

          <p className="eyebrow">자미두수 · 紫微斗數 · 명반</p>
          <h1>태어난 시간 하나로, 일·돈·관계를 읽습니다.</h1>
          <div className="guide-meta">
            <span>1분이면 완성 · 무료 · 회원가입 없음</span>
            <span>경향만, 예언 없이</span>
          </div>

          <p className="guide-lead">
            출생 정보를 넣으면 1분 안에 무료로 명반이 나와요. 가입도, 카드 정보도 필요 없습니다. 명반이 일·돈·관계에
            대해 무엇을 말하는지 바로 읽어 볼 수 있어요. 자미두수(紫微斗數)는 태어난 때와 장소를 바탕으로 성향과 흐름을
            읽는 동아시아의 전통 체계입니다.
          </p>
          <p className="guide-lead">
            이 사이트가 하는 일은 두 가지예요. 명반을 정확하게 계산하고, 그 내용을 쉬운 말로 풀어 씁니다. 계산은
            오픈소스 엔진이 하기 때문에 같은 출생 정보라면 누가 만들어도 같은 명반이 나와요. 해석은 명반에 실제로
            있는 별과 궁만 다룹니다. 채워 넣지도, 예언하지도 않습니다.
          </p>

          {/* 데스크톱은 「제목 → 안내 문구 → CTA」 순서, 모바일은 .guide-hero 의 flex order 로 CTA 를 위로 올린다. */}
          <div className="guide-screen-cta">
            <Link href="/ko/chart/new" className="btn">
              무료로 명반 만들기
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
            <Link href="/daily-fortune?lang=ko" className="btn-ghost">오늘의 사주 →</Link>
            <Link className="btn-ghost" href="/en/read-chart-screenshot">스크린샷 해석 (영어)</Link>
            <Link className="basis-full text-sm underline" href="/ko/full-preview">
              샘플 해석 보기
            </Link>
            <p className="basis-full mt-1 text-xs text-[#dfcfae] sm:hidden">{TRUST_COPY.ko.comparison.heroPrice}</p>
          </div>

          <div className="guide-meta hero-meta-tail">
            <span>오픈소스 엔진</span>
            <span>전 세계 도시</span>
            <span>1회 $9.99 · 구독 없음</span>
          </div>
              </HomeIntro>
      <div className="guide">
        <div className="guide-inner">
          <ReportComparison lang="ko" showSample={false} />
          <SampleExcerpts lang="ko" />

          <section className="guide-section">
            <h2>어떻게 진행되나요</h2>
            <div className="guide-grid">
              {POINTS.map((point) => (
                <div className="guide-card" key={point.idx}>
                  <span className="idx">{point.idx}</span>
                  <span className="body">
                    <span className="nm">{point.title}</span>
                    <span className="tt">{point.body}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="guide-section">
            <h2>명반은 이렇게 만들어져요</h2>
            <p className="guide-lead">
              생년월일과 태어난 시각, 태어난 곳을 입력하면 엔진이 음력으로 바꾸고 진태양시로 보정한 뒤 열두 궁에
              별을 배치합니다. 명궁과 신궁, 주성과 보조성, 사화와 대운까지 모두 같은 규칙으로 계산돼요.
            </p>
            <p className="guide-lead">
              해석 단계의 모델은 계산을 하지 않습니다. 엔진이 확정한 사실을 문장으로 옮기는 일만 하기 때문에, 화면에
              나오는 별과 궁은 언제나 명반 안에 실제로 있는 것들이에요.
            </p>
          </section>

          <section className="guide-section">
            <h2>출생 시간이 왜 중요한가요</h2>
            <p className="guide-lead">
              자미두수에서 시진은 명궁의 위치를 정합니다. 시진이 두 시간만 달라져도 명궁과 열두 궁 전체가 돌아가기
              때문에, 출생 시간이 없으면 해석도 달라질 수밖에 없어요.
            </p>
            <p className="guide-lead">
              그래서 시간을 모르는 상태에서는 해석을 만들어 드리지 않습니다. 대신 출생 연도와 월로 이미 확정된 정보
              (음력 생일, 연주, 생년 사화, 시진과 무관한 별)를 먼저 보여 드리고, 열두 시진의 후보 명반을 나란히
              비교할 수 있게 해요. 기억나는 인생의 전환점을 골라 대운·세운과 대조하면 후보를 좁히는 데 도움이
              됩니다.
            </p>
          </section>

          <section className="guide-section">
            <h2>자주 묻는 질문</h2>
            <div className="guide-grid is-even">
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">정말 무료인가요?</span>
                  <span className="tt">명반 계산과 기본 해석은 무료이고, 카드 정보를 묻지 않습니다. 더 자세한 전체 해석은 별도 상품이에요.</span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">앞으로의 일을 알려 주나요?</span>
                  <span className="tt">아니요. 성향과 선택의 갈림길을 설명할 뿐, 사건이나 길흉을 예측하지 않습니다.</span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">태어난 시간을 모르면요?</span>
                  <span className="tt">시간 없이도 확정되는 정보를 먼저 보여 드리고, 후보 명반을 비교해 시간을 좁힐 수 있게 도와드려요.</span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">어떤 언어를 지원하나요?</span>
                  <span className="tt">한국어를 포함해 중국어, 영어, 스페인어, 프랑스어, 독일어, 일본어까지 일곱 개 언어로 볼 수 있어요.</span>
                </span>
              </div>
            </div>
          </section>

          <p className="digest-note">
            자미두수는 여기서 문화 연구와 자기 성찰의 목적으로 쓰입니다. 이 사이트의 내용은 예측도, 진단도, 인생
            조언도 아닙니다. 만 18세 이상 이용자를 위한 서비스예요.
          </p>
        </div>
      </div>
    </>
  );
}