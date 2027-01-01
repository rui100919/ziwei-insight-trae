import Calculator from '@/components/entry/Calculator';
import { synastryLocale } from '@/lib/synastry/seo';
import { seoRobots } from '@/lib/seo';
const title = '免費紫微斗數雙人合盤｜看兩人的相處與默契';
const description =
  '輸入兩人的出生日期、時間和城市，免費查看彼此的相處模式、期待與溝通建議。也可以先看虛構範例，無需註冊。';
const url = '/zh-hant/synastry';
export const metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: url,
    languages: synastryLocale('/synastry', null).languages,
  },
  robots: seoRobots(),
  openGraph: { title, description, url },
};
export default function Page() {
  return (
    <article
      lang="zh-Hant"
      style={{ width: 'min(94%, 980px)', margin: '2rem auto' }}
    >
      <a href="/synastry">简体中文</a>
      <h1
        style={{
          fontSize: 'clamp(26px,4vw,44px)',
          lineHeight: 1.35,
          marginBlock: '1rem',
        }}
      >
        {title}
      </h1>
      <p>{description}</p>
      <Calculator en={false} />
      <p>僅供文化參考，請勿據此決定一段關係。</p>
    </article>
  );
}
