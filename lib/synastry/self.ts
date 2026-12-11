import type { ZiweiChart } from '../ziwei/types';
import {
  effectiveMajorStars,
  fortunePalace,
  hasSha,
  hasTransform,
  mingPalace,
  spousePalace,
} from './rules';

/**
 * 单人「关系模式」：只读 A 自己的命盘，不涉及第二个人。
 * 用于分享链路的第一半——先给内容，再要对方的资料。
 * 全部为定性描述，不含分数、不做预测。
 */

type Copy = { zh: string; en: string };

const STAR_ATTRACTION: Record<string, Copy> = {
  紫微: { zh: '有主见、体面、不太轻易低头', en: 'self-possessed, dignified, rarely the first to yield' },
  天机: { zh: '反应快、想法多、情绪转得快', en: 'quick-thinking, full of ideas, fast-changing moods' },
  太阳: { zh: '外向、愿意扛事、把光给别人', en: 'outgoing, willing to carry the weight, gives the spotlight away' },
  武曲: { zh: '务实、说话直接、重视结果', en: 'practical, blunt, results-first' },
  天同: { zh: '温和、会享受、不爱硬碰', en: 'gentle, pleasure-loving, avoids head-on conflict' },
  廉贞: { zh: '有魅力、情绪浓度高、忽冷忽热', en: 'magnetic, emotionally intense, warm then distant' },
  天府: { zh: '稳、会打理、给人安全感', en: 'steady, well-organized, makes people feel safe' },
  太阴: { zh: '细腻、敏感、需要被读懂', en: 'subtle, sensitive, needs to be understood without explaining' },
  贪狼: { zh: '有趣、社交广、什么都想试', en: 'fun, socially wide, wants to try everything' },
  巨门: { zh: '表达欲强、爱讨论、嘴上不让人', en: 'expressive, argumentative, never lets a point go' },
  天相: { zh: '体贴、守规则、会照顾场面', en: 'considerate, rule-following, smooths over the room' },
  天梁: { zh: '有原则、像长辈、爱讲道理', en: 'principled, elder-like, fond of reasoning things out' },
  七杀: { zh: '干脆、有冲劲、说走就走', en: 'decisive, driven, leaves without a long goodbye' },
  破军: { zh: '敢推翻、爱新鲜、不恋旧', en: 'willing to tear things down, loves novelty, rarely nostalgic' },
};

const INVEST: Record<string, Copy> = {
  禄: { zh: '你习惯先给出去：时间、资源、情绪，先投入再看回应。', en: 'You give first — time, resources, attention — and read the response afterwards.' },
  权: { zh: '你习惯先定方向：把安排做好，再邀请对方进来。', en: 'You set the direction first, build the plan, then invite the other person in.' },
  科: { zh: '你习惯先讲清楚：把道理和边界说明白，才觉得安心。', en: 'You explain first — the reasoning and the boundaries — and only then feel settled.' },
  忌: { zh: '你习惯先确认：反复核对对方的态度，才敢往下走。', en: 'You confirm first, checking the other person’s stance repeatedly before moving forward.' },
  none: { zh: '你习惯先观察：不急着表态，等看清对方的节奏再决定投入多少。', en: 'You observe first, holding back until you can read the other person’s pace.' },
};

const DRAIN: Record<string, Copy> = {
  both: { zh: '你的消耗点是「憋着」：压力来时先自己消化，表面没事，账却记着。', en: 'Your drain point is holding it in: pressure gets absorbed quietly, everything looks fine, and the ledger keeps growing.' },
  sha: { zh: '你的消耗点是「被推着走」：对方节奏一快，你容易先配合、后算账。', en: 'Your drain point is being pushed along: when the other person speeds up, you comply first and settle the account later.' },
  ji: { zh: '你的消耗点是「反复确认」：一句话没回应，你会自己补很多解释。', en: 'Your drain point is repeated checking: when a message goes unanswered, you fill the gap with explanations.' },
  none: { zh: '你的恢复方式是「独处」：需要一段完全不解释的时间，才能重新有余量。', en: 'You recharge alone: you need a stretch of time where nothing has to be explained before you have room again.' },
};

const PARTNER_VIEW: Copy = {
  zh: '在对方的命盘里，对伴侣的期待偏向：{traits}。这是期待模板，不是对方本人的样子。',
  en: 'In this chart, the expectation of a partner leans toward: {traits}. This is an expectation template, not who the other person actually is.',
};

export interface SelfPattern {
  attraction: string;
  invest: string;
  drain: string;
  partnerView: string;
}

function pick(copy: Copy, lang: string): string {
  return lang === 'zh' ? copy.zh : copy.en;
}

export function buildSelfPattern(chart: ZiweiChart, lang: string): SelfPattern {
  const spouse = spousePalace(chart);
  const ming = mingPalace(chart);
  const fortune = fortunePalace(chart);

  const spouseStars = effectiveMajorStars(spouse);
  const traits = spouseStars.map((s) => STAR_ATTRACTION[s]).filter(Boolean);
  const traitText = traits.length
    ? traits.map((t) => pick(t, lang)).join(lang === 'zh' ? '；' : '; ')
    : lang === 'zh'
      ? '没有单一固定类型，随相处方式变化'
      : 'no single fixed type — it shifts with how the relationship develops';

  const mingStars = effectiveMajorStars(ming);
  const hua =
    (['禄', '权', '科', '忌'] as const).find((h) => hasTransform(ming, h)) ?? 'none';

  const sha = hasSha(fortune);
  const ji = hasTransform(fortune, '忌');
  const drainKey = sha && ji ? 'both' : sha ? 'sha' : ji ? 'ji' : 'none';

  const attraction =
    lang === 'zh'
      ? `你容易被「${traitText}」的人吸引。这来自你的夫妻宫，而不是对方做了什么。`
      : `You are drawn to people who are ${traitText}. That comes from your Spouse Palace, not from anything the other person does.`;

  return {
    attraction,
    invest: pick(INVEST[hua], lang),
    drain: pick(DRAIN[drainKey], lang),
    partnerView: pick(PARTNER_VIEW, lang).replace('{traits}', traitText),
  };
}