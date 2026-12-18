import type { Metadata } from 'next';
import Link from 'next/link';
import { ScreenshotReaderFrame } from '@/components/ScreenshotReaderFrame';
import { seoRobots } from '@/lib/seo';

const PATH = '/read-chart-screenshot';
const title = '免费解盘｜命盘截图解读';
const description = '目前支持中英文命盘截图解读。选图后圈出命宫，核对主星，再看白话释义。不用登录，图片不上传。';

export const metadata: Metadata = {
  title, description, robots: seoRobots(),
  alternates: { canonical: PATH, languages: { 'zh-CN': PATH, en: '/en/read-chart-screenshot' } },
  openGraph: { type: 'website', title, description, url: PATH, locale: 'zh_CN' },
};

export default function Page() {
  return (
    <article className="guide">
      <div className="guide-inner">
        <nav className="guide-crumb" aria-label="面包屑">
          <Link href="/?lang=zh">首页</Link><span aria-hidden="true">/</span><span className="current">免费解盘</span>
        </nav>
        <p className="eyebrow">免费 · 不用注册</p>
        <h1>已有命盘？用截图读懂命宫。</h1>
        <p className="guide-lead">目前支持中英文命盘截图解读。圈出命宫，确认读到哪颗主星，再看白话释义。</p>
        <p className="mb-5 text-sm text-[#b9c4d6]">支持简体、繁体及英文拼音星名。图片与识别文字留在浏览器，不上传。</p>
        <ScreenshotReaderFrame language="zh" />
        <section className="guide-section">
          <h2>看完这一宫，再看整份报告</h2>
          <p>这里先读一个确认过的落点，不是完整解盘，也不会用截图重新排盘。想知道整份报告怎么写，可以先看虚构样品。</p>
        </section>
        <nav className="guide-screen-cta" aria-label="下一步">
          <Link className="btn" href="/full-preview">看完整样品</Link>
          <Link className="btn-ghost" href="/chart/new?lang=zh">免费排我的盘</Link>
        </nav>
      </div>
    </article>
  );
}
