import { buildChart, type ChartInput } from '@/lib/engine';
import type { ZiweiChart } from '@/lib/ziwei/types';
import type { Lang } from '@/lib/i18n';

/**
 * 出生时辰未知时的候选盘。
 *
 * 每个候选都是「按某个钟表时间真实排一次盘」的结果：走引擎的真太阳时校正与子时换日，
 * 与用户选定后生成的最终解读完全一致，不会出现预览与实际不符。
 */
export interface CandidateStars {
  /** 主星名；本宫无主星时为借自对宫的主星 */
  stars: string[];
  /** stars 是否借自对宫 */
  borrowed: boolean;
}

export interface CandidateChart {
  /** 该时段起点的钟表时间，如 '00:00' */
  clock: string;
  /** 该钟表时间校正后的时辰索引（0=子），仅供核对 */
  hour: number;
  mingBranch: number;
  shenBranch: number;
  wuxingJuName: string;
  mingZhu: string | null;
  shenZhu: string | null;
  mingMajorStars: string[];
  mingBorrowed: boolean;
  /** 身宫落在哪个宫（引擎宫名，如「夫妻」） */
  shenPalace: string;
  parentsPalace: CandidateStars;
  siblingsPalace: CandidateStars;
}

export type CandidateInput = Omit<ChartInput, 'birthTime' | 'timeKnown'>;

/** 十二个时段各取一个代表时刻：子 00:00、丑 02:00 …… 亥 22:00。 */
export const CANDIDATE_CLOCKS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

/** 取某宫的主星；空宫时返回借自对宫的主星，并标出这是借来的。 */
function majorsOf(chart: ZiweiChart, name: string): CandidateStars {
  const palace = chart.palaces.find((p) => p.name === name);
  const major = (palace?.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name);
  if (major.length > 0) return { stars: major, borrowed: false };
  return { stars: palace?.borrowedStars ?? [], borrowed: true };
}

export function candidateCharts(input: CandidateInput, lang: Lang): CandidateChart[] {
  return CANDIDATE_CLOCKS.map((h) => {
    const clock = `${String(h).padStart(2, '0')}:00`;
    const built = buildChart({ ...input, birthTime: clock, timeKnown: true }, lang);
    const chart = built.chart;
    const ming = majorsOf(chart, '命宫');
    return {
      clock,
      hour: built.birthInfo.hour,
      mingBranch: chart.mingGongBranch,
      shenBranch: chart.shenGongBranch,
      wuxingJuName: chart.wuxingJuName,
      mingZhu: chart.mingZhu ?? null,
      shenZhu: chart.shenZhu ?? null,
      mingMajorStars: ming.stars,
      mingBorrowed: ming.borrowed && ming.stars.length > 0,
      shenPalace: chart.palaces.find((p) => p.branch === chart.shenGongBranch)?.name ?? '命宫',
      parentsPalace: majorsOf(chart, '父母'),
      siblingsPalace: majorsOf(chart, '兄弟'),
    };
  });
}