import type { Palace, SiHua, ZiweiChart } from '../ziwei/types';

/**
 * 合盘规则表：只描述盘面事实之间关系，不做吉凶判决。
 * 所有分值与映射都是确定性常量，同一对输入永远得到同一结果。
 */

/** 主星分组，用于判断两盘主星是否属同一结构。 */
export const STAR_GROUPS: Record<string, string[]> = {
  ziFuWuXiang: ['紫微', '天府', '武曲', '天相'],
  shaPoLang: ['七杀', '破军', '贪狼'],
  jiYueTongLiang: ['天机', '太阴', '天同', '天梁'],
  riYue: ['太阳', '太阴'],
};

/** 煞星：只用于描述结构张力，不表示灾祸。 */
export const SHA_STARS = new Set(['擎羊', '陀罗', '火星', '铃星', '地空', '地劫']);

export function majorStars(palace: Palace | undefined): string[] {
  return (palace?.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name);
}

/** 空宫取对宫借星，与展示层口径一致。 */
export function effectiveMajorStars(palace: Palace | undefined): string[] {
  const own = majorStars(palace);
  if (own.length) return own;
  return palace?.borrowedStars ?? [];
}

export function findPalace(chart: ZiweiChart, name: string): Palace | undefined {
  return (chart.palaces ?? []).find((p) => p.name.includes(name));
}

export function mingPalace(chart: ZiweiChart): Palace | undefined {
  return (chart.palaces ?? []).find((p) => p.isMingGong) ?? findPalace(chart, '命宫');
}

export function spousePalace(chart: ZiweiChart): Palace | undefined {
  return findPalace(chart, '夫妻');
}

export function fortunePalace(chart: ZiweiChart): Palace | undefined {
  return findPalace(chart, '福德');
}

export function hasSha(palace: Palace | undefined): boolean {
  return (palace?.stars ?? []).some((s) => SHA_STARS.has(s.name));
}

export function hasTransform(palace: Palace | undefined, hua: SiHua): boolean {
  return (palace?.stars ?? []).some((s) => s.siHua === hua);
}

/** 三方四正：本宫、两个三合位、对宫。 */
export function inSanFang(branch: number, target: number): boolean {
  return [0, 4, 6, 8].some((offset) => (branch + offset) % 12 === target % 12);
}

export function sanFangBranches(branch: number): number[] {
  return [branch, (branch + 4) % 12, (branch + 8) % 12, (branch + 6) % 12];
}

/** 找出某颗星在目标命盘中的落宫。 */
export function palaceOfStar(chart: ZiweiChart, starName: string): Palace | undefined {
  return (chart.palaces ?? []).find((p) => (p.stars ?? []).some((s) => s.name === starName));
}

/** 某张盘里带指定四化的星与落宫。 */
export function transformsOf(chart: ZiweiChart, hua: SiHua): { star: string; palace: Palace }[] {
  const out: { star: string; palace: Palace }[] = [];
  for (const palace of chart.palaces ?? []) {
    for (const star of palace.stars ?? []) {
      if (star.siHua === hua) out.push({ star: star.name, palace });
    }
  }
  return out;
}

const HE_YI = new Set(['0-1', '2-11', '3-10', '4-9', '5-8', '6-7']);

export type BranchRelationKey = 'same' | 'he' | 'sanhe' | 'chong' | 'none';

/** 命宫地支关系：同支 / 六合 / 三合 / 相冲 / 无关。 */
export function branchRelation(a: number, b: number): { key: BranchRelationKey; score: number } {
  if (a === b) return { key: 'same', score: 75 };
  const pair = [Math.min(a, b), Math.max(a, b)].join('-');
  if (HE_YI.has(pair)) return { key: 'he', score: 88 };
  if (a % 4 === b % 4) return { key: 'sanhe', score: 82 };
  if ((a + 6) % 12 === b) return { key: 'chong', score: 50 };
  return { key: 'none', score: 66 };
}

/** 两盘主星是否共享同一结构组。 */
export function sharesGroup(a: string[], b: string[]): boolean {
  for (const stars of Object.values(STAR_GROUPS)) {
    const inA = a.some((s) => stars.includes(s));
    const inB = b.some((s) => stars.includes(s));
    if (inA && inB) return true;
  }
  return false;
}

export function intersects(a: string[], b: string[]): boolean {
  return a.some((s) => b.includes(s));
}