'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { HOME_SAMPLE_LABELS, PALACE_LABELS, t, type Lang } from '@/lib/i18n';
import { SampleExcerpts } from '@/components/SampleExcerpts';
import { WealthPalaceSampleZh } from '@/components/WealthPalaceSampleZh';
import { ReportComparison } from '@/components/ReportComparison';
import { TRUST_COPY } from '@/lib/trust-copy';
import sampleLayout from './home-sample.module.css';
import { useLang } from '@/components/LangProvider';
import { Starfield } from '@/components/oriental/Starfield';
import { trackEvent, E } from '@/lib/analytics';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { demoStore, isDemoMode } from '@/lib/demo';

/** 三步段的中文序号（艺术类标签，跨语言保留中文）。 */
const STEP_NUMS = ['壹', '贰', '叁'] as const;

/**
 * 英文首屏标题：结果导向。
 * 原来 H1 只写品牌名，英文访客第一眼看不到「这是什么、对我有什么用」；
 * 品牌移到上方小字，H1 直接说清能读到什么。
 */
const HERO_TITLE_EN = 'See what your birth hour says about work, money and relationships.';

/** 十二宫段落底部的内链：把首页权重导给内容页。 */
const GUIDES_LINK: Record<Lang, string> = {
  zh: '十二宫与主星，逐条读法',
  en: 'Palaces and stars, explained one by one',
  es: 'Palacios y estrellas, uno por uno',
  fr: 'Palais et étoiles, un par un',
  de: 'Paläste und Sterne, einzeln erklärt',
  ja: '十二宮と主星を一つずつ',
  ko: '열두 궁과 주성, 하나씩 풀어보기',
};

/** 流年页内链：给「今年怎么样」这类搜索一个落点。 */
const LIUNIAN_LINK: Record<Lang, string> = {
  zh: '2027 丁未年紫微斗数流年四化',
  en: '2027, the year ahead at a glance',
  es: '2027, el año que viene de un vistazo',
  fr: '2027, l’année à venir en bref',
  de: '2027, das kommende Jahr im Überblick',
  ja: '2027年（丁未）の流年をざっと見る',
  ko: '2027년 정미년(丁未) 세운 한눈에 보기',
};

/** data-reveal 交错延迟的内联自定义属性。 */
function revealDelay(ms: string): CSSProperties {
  return { '--d': ms } as CSSProperties;
}

/** 印章文字拆成竖排两行：拉丁按空格拆，中文按字拆。 */
function sealLines(s: string): string[] {
  return s.includes(' ') ? s.split(' ') : Array.from(s);
}

export function Home() {
  const { lang } = useLang();
  // 已登录时首屏主按钮改为「我的账户」，不再展示无意义的「注册」。
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (isDemoMode()) { setSignedIn(!!demoStore.getUser()); return; }
    let active = true;
    createClient().auth.getUser().then(({ data }) => { if (active) setSignedIn(!!data.user); });
    return () => { active = false; };
  }, []);

  const steps: [string, string][] = [
    [t(lang, 'step1'), t(lang, 'step1d')],
    [t(lang, 'step2'), t(lang, 'step2d')],
    [t(lang, 'step3'), t(lang, 'step3d')],
  ];

  return (
    <>
      {/* HERO */}
      <section className={`${lang === 'zh' || lang === 'en' ? `hero ${sampleLayout.readingHero}` : 'hero'}${lang === 'en' ? ' en-hero' : ''}`} id="top">
        <div className="hero-media" aria-hidden="true" />
        <div className="hero-veil" aria-hidden="true" />
        <Starfield />

        <div className={lang === 'zh' || lang === 'en' ? `hero-inner ${sampleLayout.readingInner}` : 'hero-inner'}>
          <div className="hero-copy">
            <p className="eyebrow" data-reveal>
              <span className="dot" />
              {lang === 'en' ? 'Zi Wei Insight · Zi Wei Dou Shu' : t(lang, 'heroEyebrow')}
            </p>
            <h1 className="hero-title" data-reveal style={revealDelay('.1s')}>
              {lang === 'en' ? HERO_TITLE_EN : t(lang, 'brand')}
            </h1>
            {lang === 'en' ? (
              <>
                {/* 手机端用短导语，把样例卡的第一句白话提进首屏；桌面仍用完整导语。 */}
                <p className="hero-sub hidden sm:block" data-reveal style={revealDelay('.22s')}>{t(lang, 'heroSub')}</p>
                <p className="hero-sub sm:hidden" data-reveal style={revealDelay('.22s')}>
                  Free chart in about a minute, no sign-up.
                </p>
              </>
            ) : (
              <p className="hero-sub" data-reveal style={revealDelay('.22s')}>
                {lang === 'zh' ? '免费排出自己的命盘，先看基础解读。不用注册，也可以先看看我们怎么读。' : t(lang, 'heroSub')}
              </p>
            )}
            {/* 英文把「免费 / 不用注册」提到按钮之前，先给条件再给动作。 */}
            {lang === 'en' && (
              <p className="mt-4 text-[13px] tracking-[0.05em] text-[rgba(244,238,225,0.72)]" data-reveal style={revealDelay('.3s')}>
                {t(lang, 'heroReassure')}
              </p>
            )}
            <div className="hero-actions" data-reveal style={revealDelay('.34s')}>
              <Link href={signedIn ? '/account?v=3' : `/chart/new?lang=${lang}`} className="btn" onClick={() => trackEvent(E.CTA_CLICK, { button: signedIn ? 'hero_account' : 'hero_free_chart' })}>
                {signedIn ? t(lang, 'account') : t(lang, 'ctaFreeChart')}
                <span className="arw" aria-hidden="true">→</span>
              </Link>
              <Link
                href={
                  lang === 'zh'
                    ? '/read-chart-screenshot?lang=zh'
                    : lang === 'en'
                      ? '/en/read-chart-screenshot'
                      : `/full-preview?v=3&lang=${lang}`
                }
                className="btn-ghost"
                aria-describedby={lang === 'zh' || lang === 'en' ? 'hero-screenshot-note' : undefined}
                onClick={() => trackEvent(E.CTA_CLICK, { button: lang === 'zh' || lang === 'en' ? 'hero_screenshot_reading' : 'hero_full_sample' })}
              >
                {lang === 'zh' ? '免费解盘' : lang === 'en' ? 'Read a chart screenshot' : t(lang, 'heroCtaFullSample')}
              </Link>
            </div>
            {lang === 'zh' && (
              <div>
                <p id="hero-screenshot-note" className="mt-2 text-xs text-[#c8bba9]">目前支持中英文命盘截图解读。</p>
                <p className="mt-1 text-xs text-[#ded0b2]">完整版 $9.99 USD 一次性付费 · 无订阅</p>
                <Link href="/liunian/2027" className="mt-3 inline-block text-sm text-gold underline underline-offset-4">2027 丁未年紫微斗数流年四化 →</Link>
              </div>
            )}
            {lang === 'en' && (
              <p id="hero-screenshot-note" className="mt-2 text-xs text-[#c8bba9]">
                No chart yet? Get one free from your birth details. Already have one? Read a screenshot of your Zi Wei
                chart — Chinese or English.
              </p>
            )}
            {lang !== 'en' && lang !== 'zh' && (
              <div>
                <p className="mt-3 text-[12px] tracking-[0.06em] text-[rgba(244,238,225,0.7)]" data-reveal style={revealDelay('.52s')}>
                  {t(lang, 'heroReassure')}
                </p>
                <p className="mt-1 text-xs text-[#ded0b2]">{TRUST_COPY[lang].comparison.heroPrice}</p>
              </div>
            )}
            {lang !== 'zh' && (<>
            <p className="hidden sm:block mt-2 text-[12px] tracking-[0.06em] text-[rgba(244,238,225,0.6)]" data-reveal style={revealDelay('.56s')}>
              {t(lang, 'engineTrust')}
            </p>
            <p className="hero-note hidden sm:flex" data-reveal style={revealDelay('.46s')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M12 2.6l2.2 6.1 6.1 2.2-6.1 2.2L12 19.2l-2.2-6.1L3.7 10.9l6.1-2.2z" />
              </svg>
              {t(lang, 'tagline')}
            </p>
            </>)}
          </div>
          {(lang === 'zh' || lang === 'en') && <WealthPalaceSampleZh lang={lang} />}
        </div>

        <div className="hero-edge" aria-hidden="true">
          <i />
          <span>{t(lang, 'heroEdge')}</span>
        </div>
        <div className="scroll-cue" aria-hidden="true">
          <span>SCROLL</span>
          <span className="line" />
        </div>
      </section>

      {/* CREED */}
      <section className="creed" id="creed">
        <div className="wrap">
          <div className="creed-inner">
            <div data-reveal>
              <p className="label">
                <span className="cn">{t(lang, 'creedLabel')}</span>
              </p>
              <h2>{t(lang, 'creedTitle')}</h2>
              <p className="creed-body">{t(lang, 'creedBody')}</p>
              <div className="creed-meta">
                <span className="seal" aria-hidden="true">
                  {sealLines(t(lang, 'sealChars')).map((ch, i) => (
                    <span key={i}>{ch}</span>
                  ))}
                </span>
              </div>
            </div>
            <div className="scroll-strip" data-reveal style={revealDelay('.15s')} aria-hidden="true">
              <p className="vertical">
                <span>{t(lang, 'creedScroll')}</span>
              </p>
              <span className="cap">Zi Wei Insight</span>
            </div>
          </div>
        </div>
      </section>

      {/* PALACES */}
      <section className="palaces" id="palaces">
        <div className="wrap">
          <div className="palaces-head">
            <div data-reveal>
              <p className="label">
                <span className="cn">{t(lang, 'navPalaces')}</span>
              </p>
              <h2>{t(lang, 'palacesTitle')}</h2>
            </div>
            <p data-reveal style={revealDelay('.12s')}>
              {t(lang, 'palacesDesc')}
            </p>
          </div>

          <div className="chart-grid" data-reveal>
            {PALACE_LABELS[lang].map((name, i) => (
              <div className={`palace p${i + 1}`} key={name}>
                <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <div className={`nm${lang === 'zh' || lang === 'ja' ? '' : ' translated'}`}>{name}</div>
                </div>
              </div>
            ))}

            <div className="mid">
              <div className="mid-inner">
                <svg className="mid-mark" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                  <circle cx="40" cy="40" r="38" stroke="currentColor" strokeWidth="0.7" opacity="0.55" />
                  <circle cx="40" cy="40" r="28" stroke="currentColor" strokeWidth="0.6" opacity="0.3" strokeDasharray="2 5" />
                  <circle cx="40" cy="40" r="18" stroke="currentColor" strokeWidth="0.6" opacity="0.3" />
                  <path d="M40 22l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="currentColor" opacity="0.9" />
                  <circle cx="40" cy="40" r="2" fill="#FCF8EF" />
                </svg>
                <div className="mid-name">{t(lang, 'palacesMidName')}</div>
                <div className="mid-line" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3" data-reveal>
            <Link href="/guides" className="btn-ghost">
              {GUIDES_LINK[lang]}
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/liunian/2027" className="btn-ghost">
              {LIUNIAN_LINK[lang]}
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/en" className="btn-ghost">
              English version
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* READING SAMPLE */}
      <section className="reading" id="sample">
        <div className="wrap">
          <div className="reading-inner">
            <div data-reveal>
              <p className="label">
                <span className="cn">{t(lang, 'sampleLabel')}</span>
              </p>
              <h2>{t(lang, 'sampleTitle2')}</h2>
              <p className="intro">{t(lang, 'sampleIntro')}</p>
            </div>

            <div className="sample-excerpts" data-reveal style={revealDelay('.12s')}>
              <div className="excerpt">
                {HOME_SAMPLE_LABELS[lang].map((label, i) => (
                  <div className="excerpt-item" key={label}>
                    <span className="no">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{label}</h3>
                      <p>{t(lang, 'sampleNote')}</p>
                    </div>
                  </div>
                ))}
              </div>

              <ReportComparison lang={lang} showSample={false} />
              <SampleExcerpts lang={lang} />

              <Link
                href={`/full-preview?v=3&lang=${lang}`}
                className="excerpt-more"
                onClick={() => trackEvent(E.CTA_CLICK, { button: 'sample_full' })}
              >
                {t(lang, 'heroCtaFullSample')}
                <span aria-hidden="true"> →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="steps" id="steps">
        <div className="wrap">
          <div className="steps-head">
            <div data-reveal>
              <p className="label">
                <span className="cn">{t(lang, 'how')}</span>
              </p>
              <h2>{t(lang, 'stepsTitle')}</h2>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map(([title, desc], i) => (
              <div className="step" key={title} data-reveal style={revealDelay(`${i * 0.12}s`)}>
                <div className="step-num">{STEP_NUMS[i]}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL */}
      <section className="final" id="start">
        <div className="final-media" aria-hidden="true" />
        <div className="final-inner">
          <div className="final-frame" data-reveal>
            <div className="final-seal" aria-hidden="true">
              {sealLines(t(lang, 'sealChars')).map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </div>
            <p className="label">
              <span className="cn">{t(lang, 'finalLabel')}</span>
            </p>
            <h2>{t(lang, 'finalTitle')}</h2>
            <p>{t(lang, 'finalBody')}</p>
            <div className="final-actions">
              <Link href={signedIn ? '/account?v=3' : `/chart/new?lang=${lang}`} className="btn" onClick={() => trackEvent(E.CTA_CLICK, { button: signedIn ? 'final_account' : 'final_free_chart' })}>
                {signedIn ? t(lang, 'account') : t(lang, 'ctaFreeChart')}
                <span className="arw" aria-hidden="true">→</span>
              </Link>
              <Link href={`/full-preview?v=3&lang=${lang}`} className="btn-ghost" onClick={() => trackEvent(E.CTA_CLICK, { button: 'final_sample' })}>
                {t(lang, 'finalCtaSample')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
