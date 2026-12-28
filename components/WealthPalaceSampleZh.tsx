'use client';
import { useState } from 'react';
import { AREA } from '@/lib/palace-teaser';
import Link from 'next/link';
import type { Lang } from '@/lib/i18n';

/**
 * 首屏的虚构财帛宫样例。
 *
 * 数据全部来自同一张固定样例盘（lib/sample-birth.ts，1990-06-15 14:30 上海，阴女）：
 * - 命宫在巳、巨门旺；
 * - 财帛宫在丑，天机落陷、陀罗、天钺同度（与 lib/sample-report.ts 一致）；
 * - 2027 丁未年，流年命宫落在未宫，即本命福德宫（也是身宫，天梁旺）。
 *
 * 只陈述盘面事实与倾向，不预言结果，也不出现「一定发财」这类判断。
 * 中文与英文共用同一份事实，只做语言本地化。
 */

type Row = { name: string; row: number; col: number; stars?: string };

const ZH_CELLS: Row[] = [
  { name: '命宫', row: 1, col: 1, stars: '巨门·旺' },
  { name: '父母', row: 1, col: 2 },
  { name: '福德', row: 1, col: 3, stars: '天梁·旺' },
  { name: '田宅', row: 1, col: 4 },
  { name: '夫妻', row: 3, col: 1 },
  { name: '兄弟', row: 2, col: 1 },
  { name: '官禄', row: 2, col: 4 },
  { name: '交友', row: 3, col: 4 },
  { name: '子女', row: 4, col: 1 },
  { name: '财帛', row: 4, col: 2, stars: '天机·陷 陀罗 天钺' },
  { name: '疾厄', row: 4, col: 3 },
  { name: '迁移', row: 4, col: 4 },
];

const EN_CELLS: Row[] = [
  { name: 'Life', row: 1, col: 1, stars: 'Ju Men · strong' },
  { name: 'Parents', row: 1, col: 2 },
  { name: 'Fortune', row: 1, col: 3, stars: 'Tian Liang · strong' },
  { name: 'Property', row: 1, col: 4 },
  { name: 'Spouse', row: 3, col: 1 },
  { name: 'Siblings', row: 2, col: 1 },
  { name: 'Career', row: 2, col: 4 },
  { name: 'Friends', row: 3, col: 4 },
  { name: 'Children', row: 4, col: 1 },
  { name: 'Wealth', row: 4, col: 2, stars: 'Tian Ji fallen · Tuo Luo · Tian Yue' },
  { name: 'Health', row: 4, col: 3 },
  { name: 'Travel', row: 4, col: 4 },
];

const COPY = {
  zh: {
    bad: '虚构样例 · 不是你的命盘',
    title: '2027 年财运怎么看？',
    plain: [
      '这张盘的财帛宫是「天机落陷、陀罗同宫」：赚钱靠判断和信息差，方式会变，不适合把收入押在单一来源上。',
      '2027 丁未年，流年命宫走到本命福德宫（也是身宫）：更像「先想清楚要不要做」的一年。陀罗主慢，适合拉长周期，不等于一定发财。',
    ],
    techLabel: '专业读法',
    tech:
      '财帛宫在丑，天机落陷，陀罗、天钺同度。主星落陷读作「想得多、定得慢」，陀罗读作反复与拖延，因此这张盘更适合长线积累而不是快进快出。2027 丁未，未宫是本命福德宫（身宫，天梁旺），流年命宫落此，主题偏向取舍与节奏，而不是收入事件。以上只读这张虚构盘，不预言具体结果。',
    more: '看完整样品',
    center: '1990 · 阴女',
    centerSub: '命宫在巳',
    chartLabel: '虚构样例盘，选择宫位查看含义',
  },
  en: {
    bad: 'Fictional example · not your chart',
    title: 'How to read money in 2027?',
    plain: [
      'In this chart the Wealth palace holds Tian Ji (fallen) together with Tuo Luo: money comes through judgement and information, the route changes, and a single income source is rarely enough.',
      '2027 is a Ding-Wei year, and the annual Life palace lands on this chart’s Fortune palace (also its body palace): a year of deciding what to commit to rather than income simply rising. Tuo Luo is slow — build over time; this is not a promise of gain.',
    ],
    techLabel: 'The technical reading',
    tech:
      'The Wealth palace sits in Chou with Tian Ji fallen, Tuo Luo and Tian Yue. A fallen main star reads as plans that get reworked; Tuo Luo reads as delay, so long accumulation suits this chart better than quick turnover. In 2027 the annual Life palace falls in Wei — this chart’s Fortune palace (body palace, Tian Liang strong) — which puts the year’s theme on priorities and pacing rather than a money event. It describes this fictional chart only, and predicts nothing.',
    more: 'Read the full sample',
    center: '1990 · Female',
    centerSub: 'Life palace in Si',
    chartLabel: 'Fictional chart. Choose a palace to see its meaning.',
  },
} as const;

export function WealthPalaceSampleZh({ lang = 'zh' }: { lang?: Lang }) {
  const [selected, setSelected] = useState('财帛');
  const c = COPY[lang === 'en' ? 'en' : 'zh'];
  const cells = lang === 'en' ? EN_CELLS : ZH_CELLS;

  return (
    <aside
      id="wealth-palace-sample"
      aria-labelledby="wealth-palace-sample-title"
      className={`wealth-card w-full min-w-0 max-w-[31rem] scroll-mt-20 rounded-lg border border-[#9d8057] bg-[#131922]/95 p-4 text-[#f4eddf] sm:p-5${lang === 'en' ? ' wealth-card--en' : ''}`}
    >
      <div className="wealth-head">
        <p className="mb-1 text-[11px] tracking-[0.12em] text-[#dec3a0]">{c.bad}</p>
        <h2 id="wealth-palace-sample-title" className="mb-3 text-lg font-medium leading-tight text-[#f8eedc] sm:text-xl">
          {c.title}
        </h2>
      </div>

      {/* 迷你盘面：宫位按这张样例盘的实际排布，默认选中财帛宫 */}
      <div
        role="group"
        aria-label={c.chartLabel}
        className="wealth-chart mb-3 grid grid-cols-4 gap-1 text-[10px] leading-tight sm:text-[11px]"
      >
        {cells.map((cell, i) => {
          const key = ZH_CELLS[i].name;
          return (
            <button type="button" key={key} aria-pressed={selected===key}
              onClick={()=>setSelected(key)}
              style={{ gridRow: cell.row, gridColumn: cell.col }}>
              <span className="block font-medium">{cell.name}</span>
              {cell.stars && <span className="mt-0.5 block opacity-90">{cell.stars}</span>}
            </button>
          );
        })}
        <div
          aria-live="polite"
          style={{ gridRow: '2 / span 2', gridColumn: '2 / span 2' }}
          className="grid place-content-center rounded border border-[#9d8057]/40 px-1 text-center"
        >
          <strong>{cells[ZH_CELLS.findIndex(cell=>cell.name===selected)].name}</strong>
          <span>{AREA[lang][selected==='交友'?'仆役':selected]}</span>
          <span className="text-[11px] text-[#e6ba75]">{c.center}</span>
          <span className="mt-0.5 text-[10px] text-[#a9b3c4]">{c.centerSub}</span>
        </div>
      </div>

      <div className="wealth-plain space-y-1.5 text-[13px] leading-relaxed sm:text-sm">
        {c.plain.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>

      <details className="wealth-details mt-3 border-t border-[#9d8057]/40 pt-2">
        <summary className="cursor-pointer list-none text-[12px] tracking-wide text-[#dec3a0] marker:content-none">
          {c.techLabel} <span aria-hidden="true">＋</span>
        </summary>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[#dcd2c2]">{c.tech}</p>
      </details>

      <Link
        className="wealth-more mt-3 inline-block text-sm text-[#f0d5a6] underline underline-offset-4"
        href={`/full-preview?lang=${lang === 'en' ? 'en' : 'zh'}`}
      >
        {c.more}
      </Link>
    </aside>
  );
}
