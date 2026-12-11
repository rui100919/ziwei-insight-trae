import type { ZiweiChart } from '../ziwei/types';
import {
  branchRelation,
  effectiveMajorStars,
  fortunePalace,
  hasSha,
  hasTransform,
  intersects,
  inSanFang,
  mingPalace,
  palaceOfStar,
  sharesGroup,
  spousePalace,
  transformsOf,
} from './rules';

/**
 * 五维合盘计分：全部基于盘面事实的确定性规则，模型不参与算分。
 * 权重与规格 docs/superpowers/specs/2026-12-10-synastry-report.md 一致。
 */

export type DimensionKey = 'D1' | 'D2' | 'D3' | 'D4' | 'D5';
export type BandKey = 'excellent' | 'good' | 'workable' | 'challenging' | 'tense';

export interface DimensionResult {
  score: number;
  /** 供文案层选择措辞的事实代码，不直接展示。 */
  note: string;
}

export interface SynastryScores {
  overall: number;
  band: BandKey;
  dims: Record<DimensionKey, DimensionResult>;
}

export const WEIGHTS: Record<DimensionKey, number> = {
  D1: 0.25,
  D2: 0.3,
  D3: 0.2,
  D4: 0.1,
  D5: 0.15,
};

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, Math.round(n)));

/** D1 命宫契合：比较两盘命宫主星结构。 */
function scoreD1(a: ZiweiChart, b: ZiweiChart): DimensionResult {
  const aMing = mingPalace(a);
  const bMing = mingPalace(b);
  if (!aMing || !bMing) return { score: 60, note: 'unknown' };

  const aStars = effectiveMajorStars(aMing);
  const bStars = effectiveMajorStars(bMing);
  if (!aStars.length || !bStars.length) return { score: 60, note: 'unknown' };

  const borrowed = !aMing.stars.some((s) => s.type === 'major') || !bMing.stars.some((s) => s.type === 'major');
  const same = aStars.length === bStars.length && aStars.every((s) => bStars.includes(s));

  if (same) return { score: 90, note: 'identical' };
  if (intersects(aStars, bStars)) return { score: 80, note: 'shared' };
  if (sharesGroup(aStars, bStars)) return { score: borrowed ? 66 : 72, note: borrowed ? 'borrowed' : 'group' };

  const bothShaPoLang =
    aStars.some((s) => ['七杀', '破军', '贪狼'].includes(s)) &&
    bStars.some((s) => ['七杀', '破军', '贪狼'].includes(s));
  if (bothShaPoLang) return { score: 48, note: 'doubleStrong' };

  return { score: 55, note: 'different' };
}

/** D2 夫妻宫互参：A 的夫妻宫星是否落在 B 的命宫三方四正，反向同理。 */
function scoreD2(a: ZiweiChart, b: ZiweiChart): DimensionResult {
  const aSpouse = spousePalace(a);
  const bSpouse = spousePalace(b);
  const aMing = mingPalace(a);
  const bMing = mingPalace(b);
  if (!aSpouse || !bSpouse || !aMing || !bMing) return { score: 55, note: 'unknown' };

  const aSpouseStars = effectiveMajorStars(aSpouse);
  const bSpouseStars = effectiveMajorStars(bSpouse);

  const forward = aSpouseStars.some((star) => {
    const palace = palaceOfStar(b, star);
    return palace ? inSanFang(bMing.branch, palace.branch) : false;
  });
  const backward = bSpouseStars.some((star) => {
    const palace = palaceOfStar(a, star);
    return palace ? inSanFang(aMing.branch, palace.branch) : false;
  });

  let score: number;
  let note: string;
  if (forward && backward) {
    score = 95;
    note = 'mutual';
  } else if (forward || backward) {
    score = 82;
    note = 'oneWay';
  } else if (hasSha(aSpouse) && hasSha(bSpouse)) {
    score = 42;
    note = 'bothSha';
  } else if (hasSha(aSpouse) || hasSha(bSpouse)) {
    score = 52;
    note = 'oneSha';
  } else {
    score = 62;
    note = 'plain';
  }

  if (hasTransform(aSpouse, '忌') || hasTransform(bSpouse, '忌')) {
    score -= 8;
    note = `${note}Ji`;
  }
  return { score: clamp(score, 30), note };
}

/** D3 福德宫：情绪节奏与长期相处的底盘。 */
function scoreD3(a: ZiweiChart, b: ZiweiChart): DimensionResult {
  const aFortune = fortunePalace(a);
  const bFortune = fortunePalace(b);
  if (!aFortune || !bFortune) return { score: 62, note: 'unknown' };

  const aStars = effectiveMajorStars(aFortune);
  const bStars = effectiveMajorStars(bFortune);
  if (!aStars.length || !bStars.length) return { score: 62, note: 'unknown' };

  const aJi = hasTransform(aFortune, '忌');
  const bJi = hasTransform(bFortune, '忌');
  const aSha = hasSha(aFortune);
  const bSha = hasSha(bFortune);

  if ((intersects(aStars, bStars) || sharesGroup(aStars, bStars)) && !aJi && !bJi) {
    return { score: 88, note: 'aligned' };
  }
  if (intersects(aStars, bStars) || sharesGroup(aStars, bStars)) {
    return { score: 72, note: 'alignedJi' };
  }
  if (aSha && bSha) return { score: 45, note: 'bothTense' };
  if (aSha || bSha || aJi || bJi) return { score: 58, note: 'oneTense' };
  return { score: 68, note: 'parallel' };
}

/** D4 命宫地支关系。 */
function scoreD4(a: ZiweiChart, b: ZiweiChart): DimensionResult {
  const aMing = mingPalace(a);
  const bMing = mingPalace(b);
  if (!aMing || !bMing) return { score: 66, note: 'none' };
  const rel = branchRelation(aMing.branch, bMing.branch);
  return { score: rel.score, note: rel.key };
}

/** D5 四化飞化互参：一方的四化星落在对方哪个宫。 */
function scoreD5(a: ZiweiChart, b: ZiweiChart): DimensionResult {
  let score = 70;
  let jiHit = 0;

  for (const hua of ['禄', '科', '权', '忌'] as const) {
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const) {
      for (const { star } of transformsOf(from, hua)) {
        const target = palaceOfStar(to, star);
        if (!target) continue;
        const inSpouse = target.name.includes('夫妻');
        const inMing = target.name.includes('命宫');
        if (!inSpouse && !inMing) continue;

        if (hua === '禄') score += 12;
        else if (hua === '科') score += 8;
        else if (hua === '权') score += 6;
        else {
          score -= inSpouse ? 12 : 8;
          jiHit += 1;
        }
      }
    }
  }

  if (jiHit >= 2) score -= 6;
  return { score: clamp(score, 20, 95), note: jiHit >= 2 ? 'mutualJi' : jiHit === 1 ? 'oneJi' : 'benign' };
}

export function bandOf(overall: number): BandKey {
  if (overall >= 85) return 'excellent';
  if (overall >= 70) return 'good';
  if (overall >= 55) return 'workable';
  if (overall >= 40) return 'challenging';
  return 'tense';
}

export function scoreSynastry(a: ZiweiChart, b: ZiweiChart): SynastryScores {
  const dims: Record<DimensionKey, DimensionResult> = {
    D1: scoreD1(a, b),
    D2: scoreD2(a, b),
    D3: scoreD3(a, b),
    D4: scoreD4(a, b),
    D5: scoreD5(a, b),
  };

  const overall = clamp(
    (Object.keys(WEIGHTS) as DimensionKey[]).reduce((sum, key) => sum + dims[key].score * WEIGHTS[key], 0),
  );

  return { overall, band: bandOf(overall), dims };
}