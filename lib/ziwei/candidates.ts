import { buildChart, type ChartInput } from '@/lib/engine';
import type { Lang } from '@/lib/i18n';

/**
 * 出生时辰未知时的候选盘。
 *
 * 每个候选都是「按某个钟表时间真实排一次盘」的结果：走引擎的真太阳时校正与子时换日，
 * 与用户选定后生成的最终解读完全一致，不会出现预览与实际不符。
 */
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
  /** 命宫主星；命宫无主星时为借自对宫的主星 */
  mingMajorStars: string[];
  /** mingMajorStars 是否借自对宫 */
  mingBorrowed: boolean;
}

export type CandidateInput = Omit<ChartInput, 'birthTime' | 'timeKnown'>;

/** 十二个时段各取一个代表时刻：子 00:00、丑 02:00 …… 亥 22:00。 */
const CLOCK_HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

export function candidateCharts(input: CandidateInput, lang: Lang): CandidateChart[] {
  return CLOCK_HOURS.map((h) => {
    const clock = `${String(h).padStart(2, '0')}:00`;
    const built = buildChart({ ...input, birthTime: clock, timeKnown: true }, lang);
    const chart = built.chart;
    const ming = chart.palaces.find((p) => p.branch === chart.mingGongBranch);
    const major = (ming?.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name);
    const borrowed = major.length === 0 ? (ming?.borrowedStars ?? []) : [];
    return {
      clock,
      hour: built.birthInfo.hour,
      mingBranch: chart.mingGongBranch,
      shenBranch: chart.shenGongBranch,
      wuxingJuName: chart.wuxingJuName,
      mingZhu: chart.mingZhu ?? null,
      shenZhu: chart.shenZhu ?? null,
      mingMajorStars: major.length === 0 ? borrowed : major,
      mingBorrowed: major.length === 0 && borrowed.length > 0,
    };
  });
}