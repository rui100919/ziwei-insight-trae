import Script from 'next/script';
import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import './globals.css';
import { LANG_META, isLang, type Lang } from '@/lib/i18n';
import { SITE_URL, seoRobots } from '@/lib/seo';
// 手机端样式单独一份，必须在 globals.css 之后引入（同为媒体查询，后者覆盖前者）
import './styles/mobile.css';
import './styles/dawn.css';
import { LangProvider } from '@/components/LangProvider';
import { Header } from '@/components/Header';
import { MainFrame } from '@/components/MainFrame';
import { DemoBanner, SiteFooter } from '@/components/SiteChrome';
import { ScrollProgress } from '@/components/oriental/ScrollProgress';
import { RevealController } from '@/components/oriental/RevealController';

const siteUrl = SITE_URL;

/**
 * 全站禁用静态预渲染缓存。
 *
 * 这些页面都是客户端组件（数据在浏览器里取），预渲染出来的只是一层壳；
 * 一旦被 ISR/边缘缓存长期命中（s-maxage=31536000），部署新版本后用户仍会拿到
 * 旧壳和旧 chunk，表现为「改了页面但线上没变」。改为按请求渲染即可根治。
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  appleWebApp: { capable: true, title: "紫微光年", statusBarStyle: "default" },
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: { apple: [{url: "/ziwei-apple.png", sizes:"180x180", type:"image/png"}] },
  title: {
    default: 'Zi Wei Insight · 紫微光年',
    template: '%s · Zi Wei Insight',
  },
  description:
    '精准紫微斗数排盘，克制的白话解读。无需注册即可排盘，先看基础解读；注册后可保存并解锁完整报告。',
  applicationName: 'Zi Wei Insight',
  keywords: ['紫微斗数', '命盘', '排盘', 'Zi Wei Dou Shu', 'astrology', 'birth chart'],
  openGraph: {
    type: 'website',
    siteName: 'Zi Wei Insight',
    title: 'Zi Wei Insight · 紫微光年',
    description: '精准紫微斗数排盘，克制的白话解读。无需注册即可排盘，先看基础解读。',
    url: '/',
    locale: 'zh_CN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zi Wei Insight · 紫微光年',
    description: '精准紫微斗数排盘，克制的白话解读。',
  },
  robots: seoRobots(),
  // 在 Railway 配好 NEXT_PUBLIC_GOOGLE_VERIFICATION 后自动输出 GSC 验证 meta，
  // 无需改代码即可在 Search Console 完成域名验证。
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: '#07080A',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  // 首屏语言：中间件已从 ?lang= 或 /en、/es、/ko 路径解析出显式语言。
  // 没有显式信号时保持 zh，客户端仍按 localStorage / 浏览器语言接管（不改变原有行为）。
  const explicit = (await headers()).get('x-lang');
  const initialLang: Lang | undefined = isLang(explicit) ? explicit : undefined;
  const htmlLang = LANG_META[initialLang ?? 'zh'].htmlLang;
  return (
    <html lang={htmlLang} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-paper text-ink antialiased">
        {/* Plausible 埋点：仅当 NEXT_PUBLIC_PLAUSIBLE_DOMAIN 已配置时注入。
            隐私友好，无需 GDPR 弹窗；出站链接追踪自动内置。
            用 lazyOnload 而非 afterInteractive：后者会让 Next 在 head 里插入
            <link rel="preload" href="https://plausible.io/js/script.js">，
            国内网络下这个跨域请求最慢可达 1s+，直接压住首屏。埋点不该抢 LCP。 */}
        {plausibleDomain && (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="lazyOnload"
          />
        )}
        {/* 结构化数据：告诉搜索引擎这是一个站点与一个品牌实体，而不是无名新域。 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'WebSite',
                  '@id': `${siteUrl}/#website`,
                  url: siteUrl,
                  name: '紫微光年',
                  alternateName: 'Zi Wei Insight',
                  inLanguage: 'zh-CN',
                },
                {
                  '@type': 'Organization',
                  '@id': `${siteUrl}/#org`,
                  name: 'Zi Wei Insight',
                  alternateName: '紫微光年',
                  url: siteUrl,
                  logo: `${siteUrl}/icon.svg`,
                },
              ],
            }),
          }}
        />
        <LangProvider initial={initialLang}>
          <div className="grain" aria-hidden="true" />
          <div className="vignette" aria-hidden="true" />
          <ScrollProgress />
          <RevealController />
          <DemoBanner />
          <Header />
          <MainFrame>{children}</MainFrame>
          <SiteFooter />
        </LangProvider>
      </body>
    </html>
  );
}
