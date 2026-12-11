import type { BandKey, DimensionKey, SynastryScores } from './scoring';

/**
 * 合盘文案层：按规则层产出的事实代码取措辞。
 * 只描述互动结构与可执行建议，不做关系判决，不出现“注定/必然”类断言。
 * 目前提供中文与英文；其余语言回退英文（接口会标注，后续补齐）。
 */

type Copy = Record<'zh' | 'en', string>;

const BAND: Record<BandKey, Copy> = {
  excellent: {
    zh: '你们的盘面结构高度互补，多数分歧来自表达方式，而不是在意程度。',
    en: 'Your charts align closely. Most disagreements come from how you express things, not how much you care.',
  },
  good: {
    zh: '整体节奏契合，差异集中在少数具体情境，提前约定处理方式会省掉很多消耗。',
    en: 'Your overall rhythm fits. The friction sits in a few specific situations, and agreeing on how to handle them early saves a lot of energy.',
  },
  workable: {
    zh: '你们的结构差异明显，但也因此能补上对方缺的那一块，前提是把分歧讲清楚。',
    en: 'Your structures differ noticeably, which also means each of you covers what the other lacks — as long as the differences get named.',
  },
  challenging: {
    zh: '你们的节奏差得比较开，同一件事的默认做法往往不同，需要把规则说在前面。',
    en: 'Your rhythms run at different speeds, and your default way of handling the same thing often differs. Set the rules in advance.',
  },
  tense: {
    zh: '盘面显示两人都偏向坚持自己的方式，摩擦点集中在决策与节奏，需要外部机制而不是靠忍。',
    en: 'Both charts lean toward holding their own approach. The friction sits in decisions and pace, and it needs a mechanism rather than endurance.',
  },
};

const DIM_HEADING: Record<DimensionKey, Copy> = {
  D1: { zh: '性格主轴', en: 'Core temperament' },
  D2: { zh: '彼此的期待', en: 'What you expect from each other' },
  D3: { zh: '情绪节奏', en: 'Emotional rhythm' },
  D4: { zh: '相处底色', en: 'Baseline chemistry' },
  D5: { zh: '付出与消耗', en: 'Give and drain' },
};

type DimCopyTable = Record<DimensionKey, Record<string, Copy>>;

const DIM_BODY: DimCopyTable = {
  D1: {
    identical: {
      zh: '两人的命宫主星结构接近，看事情的角度相似，沟通成本低；代价是容易同时忽略同一类风险。',
      en: 'Your Life Palaces share a similar structure, so you read situations the same way and communication is cheap. The trade-off: you tend to miss the same risks together.',
    },
    shared: {
      zh: '两人的命宫有共同主星，能快速理解对方的动机；差异在次要性格上，通常不影响大方向。',
      en: 'A shared main star means you grasp each other’s motives quickly. Differences sit in secondary traits and rarely affect the big picture.',
    },
    group: {
      zh: '两人命宫属于同一结构组，处理事情的路数接近，容易形成默契，也容易一起钻牛角尖。',
      en: 'Your Life Palaces fall in the same structural group: similar approach, easy rapport, and a shared tendency to overthink the same things.',
    },
    borrowed: {
      zh: '一方命宫为空宫、借对宫主星，性格呈现会随环境变化，另一方需要给对方留出切换状态的空间。',
      en: 'One Life Palace is empty and borrows from the opposite palace, so that person’s style shifts with context. The other needs to leave room for those switches.',
    },
    different: {
      zh: '两人的性格主轴不同，好处是互补，代价是同一件事的默认反应经常相反，需要翻译彼此的意思。',
      en: 'Your core temperaments differ. That is complementary, but your default reactions to the same event are often opposite, so translation is required.',
    },
    doubleStrong: {
      zh: '两人都偏向主动、快速、要结果，配合起来推进力强，冲突时也容易同时加速。',
      en: 'Both charts lean active, fast and results-first. Together you move quickly, and in conflict you both accelerate at once.',
    },
    unknown: {
      zh: '有一方命宫信息不完整，这一维仅供参考。',
      en: 'One Life Palace lacks complete information, so treat this dimension as indicative only.',
    },
  },
  D2: {
    mutual: {
      zh: '双方夫妻宫的主星正好落在对方命宫的结构里，彼此对“伴侣”的想象与对方的实际样子对得上。',
      en: 'Each person’s Spouse Palace lands in the other’s Life Palace structure, so what you picture in a partner matches who the other actually is.',
    },
    oneWay: {
      zh: '一方对伴侣的期待，正好落在另一方的性格主轴上；反向没有那么直接，容易出现“一个人更懂另一个人”。',
      en: 'One person’s expectation of a partner lands right on the other’s core temperament; the reverse is less direct, so understanding can feel one-sided.',
    },
    bothSha: {
      zh: '双方夫妻宫都带张力星，关系里容易反复拉扯；把冲突当议题处理，而不是当感情失败的证据。',
      en: 'Both Spouse Palaces carry tension stars, so the relationship pulls back and forth. Treat conflict as an agenda item, not as proof the relationship is failing.',
    },
    oneSha: {
      zh: '一方夫妻宫带张力星，那一方在亲密关系里更敏感；另一方需要更明确地表达稳定信号。',
      en: 'One Spouse Palace carries tension stars, so that person is more sensitive in intimacy. The other needs to signal stability more explicitly.',
    },
    plain: {
      zh: '双方的伴侣期待没有强对应，也没有明显张力，关系更多靠后天磨合而不是初始吸引。',
      en: 'There is neither a strong match nor obvious tension in your partner expectations — the bond is built through time rather than initial pull.',
    },
    unknown: {
      zh: '有一方宫位信息不完整，这一维仅供参考。',
      en: 'One chart is incomplete here, so treat this dimension as indicative only.',
    },
  },
  D3: {
    aligned: {
      zh: '两人的福德宫结构接近，放松方式和精神需求同频，独处与相处的时间容易协调。',
      en: 'Your Fortune Palaces are similar: you relax in comparable ways and need the same kind of downtime, so balancing alone time and together time is easier.',
    },
    alignedJi: {
      zh: '福德宫结构接近，但一方有明显的情绪消耗点；提前说清“什么会让你累”，比事后解释有效。',
      en: 'The structures align, but one side has a clear emotional drain point. Naming what tires you out before it happens beats explaining afterwards.',
    },
    parallel: {
      zh: '两人的放松方式不同但互不干扰，只要不强行要求对方用同一种方式恢复，就不会成为问题。',
      en: 'You recharge differently but without conflict — as long as neither insists the other recover the same way.',
    },
    oneTense: {
      zh: '一方的情绪底盘偏紧，需要更长的缓冲时间；另一方如果把这种慢解读为冷淡，容易产生误会。',
      en: 'One side runs a tighter emotional baseline and needs a longer buffer. If the other reads that pace as coldness, misunderstandings follow.',
    },
    bothTense: {
      zh: '两人都容易把压力往里收，表面平静但积压明显；需要固定一个“把话说出来”的机制。',
      en: 'Both of you tend to absorb pressure quietly, so things look calm while tension accumulates. You need a fixed routine for saying things out loud.',
    },
    unknown: {
      zh: '有一方福德宫信息不完整，这一维仅供参考。',
      en: 'One Fortune Palace is incomplete, so treat this dimension as indicative only.',
    },
  },
  D4: {
    he: {
      zh: '两人命宫地支六合，相处底色顺畅，日常小事上容易达成一致。',
      en: 'Your Life Palaces form a six-harmony pair: day-to-day life flows, and small decisions are easy to agree on.',
    },
    sanhe: {
      zh: '两人命宫地支三合，节奏天然合拍，适合一起做长期的事。',
      en: 'Your Life Palaces form a three-harmony group: the pace matches naturally, which suits long-term projects together.',
    },
    same: {
      zh: '两人命宫落在同一地支，行为模式相似，理解快，但也容易同时卡在同一个点。',
      en: 'Your Life Palaces share the same branch: similar behaviour, quick understanding, and the same blind spot.',
    },
    none: {
      zh: '两人命宫地支无明显关系，相处靠具体互动建立，不受先天底色左右。',
      en: 'There is no marked branch relationship, so the bond is built through actual interaction rather than baseline chemistry.',
    },
    chong: {
      zh: '两人命宫地支相冲，节奏相反，容易互相触发；把“谁先退一步”变成规则，比临场较量有效。',
      en: 'Your Life Palaces oppose each other: opposite rhythms that trigger each other easily. Turn “who steps back first” into a rule instead of a contest.',
    },
  },
  D5: {
    benign: {
      zh: '双方的生年四化没有直接冲入对方的核心宫位，付出与回报大体对等。',
      en: 'Neither chart’s birth transformations land directly on the other’s core palaces — giving and receiving stay roughly balanced.',
    },
    oneJi: {
      zh: '有一方的化忌落入对方核心宫位，那一方在关系里更容易感到消耗；需要把付出说出来，而不是默默记分。',
      en: 'One chart’s transformation-of-obstruction lands on the other’s core palace, so that person drains faster. Name the effort instead of keeping score silently.',
    },
    mutualJi: {
      zh: '双方的化忌互相落入对方核心宫位，容易形成“都在付出、都觉得不被看见”的循环；需要外部规则打断它。',
      en: 'Both charts’ obstruction transformations land on each other’s core palaces, creating a loop of “both giving, neither seen”. It needs an outside rule to break.',
    },
  },
};

const ADVICE: Record<BandKey, Copy[]> = {
  excellent: [
    { zh: '把分歧限定在具体事件上，不要上升到“你不在乎我”。', en: 'Keep disagreements on the specific event; don’t escalate to “you don’t care”.' },
    { zh: '每月留一次不谈事务的相处时间，维持默契。', en: 'Reserve one agenda-free evening a month to keep the rapport alive.' },
  ],
  good: [
    { zh: '冲突升级前约定 20 分钟冷静期，再回来把话说完。', en: 'Agree on a 20-minute cooling period before returning to finish the conversation.' },
    { zh: '重要决定先说结论，再说理由，减少来回解释。', en: 'Lead with the conclusion on big decisions, then the reasoning.' },
  ],
  workable: [
    { zh: '把“默认做法”写下来：钱怎么花、假期怎么安排、和双方家庭的距离。', en: 'Write down your defaults: money, holidays, and distance from each family.' },
    { zh: '每周一次 15 分钟的同步，只讲状态，不讲对错。', en: 'Hold a 15-minute weekly sync about state, not right or wrong.' },
  ],
  challenging: [
    { zh: '争议话题设定轮次：一人说 5 分钟，另一人复述后再回应。', en: 'Use turns on charged topics: five minutes each, repeat back before responding.' },
    { zh: '把“我需要空间”提前说明成常规，而不是临场消失。', en: 'Make “I need space” a stated norm instead of a sudden withdrawal.' },
  ],
  tense: [
    { zh: '先处理节奏，不处理对错：约定什么时候谈，比谈什么更重要。', en: 'Fix the rhythm before the content: when you talk matters more than what you talk about.' },
    { zh: '给关系设一个外部检查点（每月一次复盘），避免问题只在爆发时被看见。', en: 'Set an external checkpoint — a monthly review — so issues surface before they explode.' },
  ],
};

const DISCLAIMER: Copy = {
  zh: '本报告只描述两张命盘的结构关系，不预测关系结果，也不构成任何决策建议。',
  en: 'This report describes structural relationships between two charts. It does not predict outcomes and is not advice.',
};

const BAND_LABEL: Record<BandKey, Copy> = {
  excellent: { zh: '结构互补', en: 'Structurally complementary' },
  good: { zh: '整体顺畅', en: 'Generally smooth' },
  workable: { zh: '需要磨合', en: 'Needs calibration' },
  challenging: { zh: '差异较大', en: 'Noticeably different' },
  tense: { zh: '结构张力强', en: 'Structurally tense' },
};

export interface DimSection {
  key: DimensionKey;
  heading: string;
  body: string;
}

export interface SynastryContent {
  summary: string;
  bandLabel: string;
  dims: DimSection[];
  advice: string[];
  disclaimer: string;
}

function pick(copy: Copy, lang: string): string {
  return lang === 'zh' ? copy.zh : copy.en;
}

function lookup(table: Record<string, Copy> | undefined, note: string, lang: string, fallbackKey = 'unknown'): string {
  const hit = table?.[note] ?? table?.[fallbackKey];
  return hit ? pick(hit, lang) : '';
}

/** 化忌在部分维度上只是附加状态（如 plainJi），取基础文案后再补一句，避免落到“信息不完整”。 */
const JI_SENTENCE: Copy = {
  zh: '其中一方夫妻宫带化忌，这一维更容易积累没被说出口的情绪账，付出需要被明确讲出来。',
  en: 'One Spouse Palace carries an obstruction transformation, so unspoken resentment accumulates more easily here — the effort needs to be said out loud.',
};

function dimBody(key: DimensionKey, note: string, lang: string): string {
  const table = DIM_BODY[key];
  const exact = table?.[note];
  if (exact) return pick(exact, lang);

  const hasJi = note.endsWith('Ji');
  const base = hasJi ? note.slice(0, -2) : note;
  const body = lookup(table, base, lang);
  return hasJi ? `${body} ${pick(JI_SENTENCE, lang)}`.trim() : body;
}

/** 完整报告：五维 + 建议。 */
export function buildContent(scores: SynastryScores, lang: string): SynastryContent {
  const dims = (Object.keys(scores.dims) as DimensionKey[]).map((key) => ({
    key,
    heading: pick(DIM_HEADING[key], lang),
    body: dimBody(key, scores.dims[key].note, lang),
  }));

  return {
    summary: pick(BAND[scores.band], lang),
    bandLabel: pick(BAND_LABEL[scores.band], lang),
    dims,
    advice: ADVICE[scores.band].map((a) => pick(a, lang)),
    disclaimer: pick(DISCLAIMER, lang),
  };
}

/** 免费预览：只给总分区间、一个维度摘要和 2 条建议，付费内容不得出现在响应里。 */
export function buildPreview(scores: SynastryScores, lang: string) {
  const key: DimensionKey = 'D2';
  return {
    bandLabel: pick(BAND_LABEL[scores.band], lang),
    summary: pick(BAND[scores.band], lang),
    oneDimension: {
      key,
      heading: pick(DIM_HEADING[key], lang),
      body: dimBody(key, scores.dims[key].note, lang),
    },
    advice: ADVICE[scores.band].slice(0, 2).map((a) => pick(a, lang)),
    disclaimer: pick(DISCLAIMER, lang),
  };
}