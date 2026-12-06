import { generateChart } from '@/lib/ziwei/algorithm';
import { BRANCHES, STEMS } from '@/lib/ziwei/constants';
import type { BirthInfo, SiHua, ZiweiChart } from '@/lib/ziwei/types';

/**
 * 缺出生时辰时可以确定的信息。
 *
 * 命宫、十二宫、主星落宫、大限都由时辰推出——差一个时辰整张盘就会转位。
 * 只有按出生年 / 月安放的星曜位置固定，这里把它们单独取出，供「时辰未定」时展示。
 */
export interface YearFacts {
  /** 农历生日（年/月/日，闰月为负数与引擎口径一致） */
  lunarDate: { year: number; month: number; day: number; isLeapMonth: boolean } | null;
  /** 农历年干支，如「庚午」 */
  yearPillar: string | null;
  /** 生年四化：哪四颗星化禄 / 权 / 科 / 忌 */
  siHua: { hua: SiHua; star: string }[];
  /** 位置不随时辰改变的星曜与所在地支 */
  stars: { name: string; branch: number }[];
}

/** 只看这些常被引用的年系 / 月系星，避免把岁前诸星等术语一次性倒给用户。 */
const STABLE_STAR_NAMES = [
  '禄存', '擎羊', '陀罗', '天魁', '天钺', '天马',
  '红鸾', '天喜', '孤辰', '寡宿', '左辅', '右弼',
];

const SIHUA_ORDER: SiHua[] = ['禄', '权', '科', '忌'];

/**
 * 由已排出的盘反推「与时辰无关」的部分。
 *
 * 做法是把同一出生资料按十二个时辰各排一次，位置始终不变的星曜才算稳定；
 * 不靠人工维护名单，引擎规则变化时结果自动跟着变。
 */
export function yearFacts(chart: ZiweiChart): YearFacts {
  const base: BirthInfo = { ...chart.birthInfo };
  const placedAt = new Map<string, Set<number>>();

  for (let hour = 0; hour < 12; hour += 1) {
    const probe = generateChart({ ...base, hour });
    for (const palace of probe.palaces) {
      for (const star of palace.stars) {
        if (!STABLE_STAR_NAMES.includes(star.name)) continue;
        if (!placedAt.has(star.name)) placedAt.set(star.name, new Set());
        placedAt.get(star.name)!.add(palace.branch);
      }
    }
  }

  const stars = [...placedAt.entries()]
    .filter(([, branches]) => branches.size === 1)
    .map(([name, branches]) => ({ name, branch: [...branches][0] }))
    .sort((a, b) => a.branch - b.branch
      || STABLE_STAR_NAMES.indexOf(a.name) - STABLE_STAR_NAMES.indexOf(b.name));

  const siHua: { hua: SiHua; star: string }[] = [];
  for (const palace of chart.palaces) {
    for (const star of palace.stars) {
      if (star.siHua) siHua.push({ hua: star.siHua, star: star.name });
    }
  }
  siHua.sort((a, b) => SIHUA_ORDER.indexOf(a.hua) - SIHUA_ORDER.indexOf(b.hua));

  const lunar = chart.lunarInfo;
  return {
    lunarDate: lunar
      ? {
          year: lunar.lunarYear,
          month: lunar.lunarMonth,
          day: lunar.lunarDay,
          isLeapMonth: Boolean(lunar.isLeapMonth),
        }
      : null,
    yearPillar: lunar ? `${STEMS[lunar.yearStem] ?? ''}${BRANCHES[lunar.yearBranch] ?? ''}` : null,
    siHua,
    stars,
  };
}