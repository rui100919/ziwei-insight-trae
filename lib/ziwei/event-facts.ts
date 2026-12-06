import { buildChart, type ChartInput } from '@/lib/engine';
import { CANDIDATE_CLOCKS } from '@/lib/ziwei/candidates';
import { getDaXianIndexForYear } from '@/lib/ziwei/yunxian-context';
import { getLiuNianSiHua, getYearBranchIndex } from '@/lib/ziwei/sihua';
import type { ZiweiChart } from '@/lib/ziwei/types';
import type { EventYearFact } from '@/lib/ziwei/event-types';

/**
 * 候选盘的事件回溯事实。
 *
 * 流年按公历年干支取（与站内流年页同一口径），虚岁按农历生年换算，
 * 这样大限边界与流年命宫的口径一致。只输出事实，不做吉凶或事件预测。
 */
export type EventInput = Omit<ChartInput, 'birthTime' | 'timeKnown'>;

function starPalace(chart: ZiweiChart, star: string): string | null {
  if (!star) return null;
  const palace = chart.palaces.find((p) => p.stars.some((s) => s.name === star));
  return palace?.name ?? null;
}

export function eventFactsFor(chart: ZiweiChart, years: number[]): EventYearFact[] {
  return years.map((year) => {
    const dxIndex = getDaXianIndexForYear(chart, year);
    const dx = dxIndex >= 0 ? chart.daXians[dxIndex] : null;
    const age = year - chart.lunarInfo.lunarYear + 1;
    const liunianPalace = chart.palaces.find((p) => p.branch === getYearBranchIndex(year))?.name ?? '';
    const jiStar = getLiuNianSiHua(year).transforms['忌'];
    return {
      year,
      daXianPalace: dx?.palaceName ?? null,
      daXianFirst: Boolean(dx) && age === dx!.startAge,
      liunianPalace,
      liunianJiStar: jiStar,
      liunianJiPalace: starPalace(chart, jiStar),
    };
  });
}

/** 十二个候选盘在指定年份上的事实，按钟表时间对齐。 */
export function candidateEventFacts(
  input: EventInput,
  years: number[],
): { clock: string; events: EventYearFact[] }[] {
  return CANDIDATE_CLOCKS.map((h) => {
    const clock = `${String(h).padStart(2, '0')}:00`;
    const built = buildChart({ ...input, birthTime: clock, timeKnown: true }, 'zh');
    return { clock, events: eventFactsFor(built.chart, years) };
  });
}