import Link from 'next/link';

export function WealthPalaceSampleZh() {
  return (
    <section id="wealth-palace-sample" aria-labelledby="wealth-palace-sample-title" className="w-full min-w-0 max-w-[31rem] scroll-mt-20 rounded-lg border border-[#9d8057] bg-[#131922]/95 p-4 text-[#f4eddf] sm:p-6">
      <p className="mb-1 text-xs tracking-[0.12em] text-[#dec3a0]">虚构样品 · 不是你的命盘</p>
      <h2 id="wealth-palace-sample-title" className="mb-3 text-xl font-medium leading-tight text-[#f8eedc] sm:text-2xl">2027 年财运怎么看？</h2>
      <div className="border-y border-[#9d8057]/40 py-2.5">
        <h3 className="mb-1 text-[13px] font-medium tracking-wide text-[#dec3a0]">专业读法</h3>
        <p className="text-[15px] leading-relaxed">本命财帛宫天机落陷、陀罗同宫。2027 丁未，流年命宫落在本命财帛宫。</p>
      </div>
      <div className="pt-2.5">
        <h3 className="mb-1 text-[13px] font-medium tracking-wide text-[#dec3a0]">白话释义</h3>
        <p className="text-[15px] leading-relaxed">
          对这张样品盘，2027 年值得想清楚的是：钱从哪儿来，又花到哪儿。想试做生意？先挑一款试卖，看看有没有人付钱、扣完成本还剩多少。财务是这一年的主题之一，不等于一定发财。
        </p>
      </div>
      <Link className="mt-3 inline-block text-sm text-[#f0d5a6] underline underline-offset-4" href="/full-preview">看完整样品</Link>
    </section>
  );
}
