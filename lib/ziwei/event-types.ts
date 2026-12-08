import { palaceName, type Lang } from '@/lib/i18n';

/**
 * 事件回溯的共用类型与判定。
 *
 * 只陈述命盘算得出的事实：该年走哪个大限、流年命宫落在本命哪一宫、
 * 流年化忌星落哪一宫。像不像由用户自己判断，这里不做任何预测。
 */
export type EventKind =
  | 'career' | 'job' | 'study' | 'wealth' | 'move'
  | 'abroad' | 'love' | 'child' | 'health' | 'family';

export const EVENT_KINDS: EventKind[] = [
  'career', 'job', 'study', 'wealth', 'move',
  'abroad', 'love', 'child', 'health', 'family',
];

/** 事件类型对应的本命宫位（引擎宫名，不带「宫」字）。 */
export const EVENT_PALACES: Record<EventKind, string[]> = {
  career: ['官禄'],
  job: ['官禄', '迁移'],
  study: ['官禄', '父母'],
  wealth: ['财帛', '田宅'],
  move: ['迁移', '田宅'],
  abroad: ['迁移', '官禄'],
  love: ['夫妻'],
  child: ['子女', '夫妻'],
  health: ['疾厄', '福德'],
  family: ['父母', '兄弟'],
};

export interface EventYearFact {
  year: number;
  /** 该年所属大限的宫名；超出已生成大限时为 null */
  daXianPalace: string | null;
  /** 该年是否为这个大限的第一年 */
  daXianFirst: boolean;
  /** 流年命宫落在本命哪一宫 */
  liunianPalace: string;
  /** 流年化忌星名（可能是辅星） */
  liunianJiStar: string;
  /** 流年化忌星在本命盘所落宫位 */
  liunianJiPalace: string | null;
}

export interface EventScore {
  /** 该年大限宫位落在事件对应的本命宫位 */
  daXian: boolean;
  /** 流年命宫或流年化忌落在事件对应的本命宫位 */
  liuNian: boolean;
  points: number;
}

export function scoreEvent(fact: EventYearFact, kind: EventKind): EventScore {
  const domain = EVENT_PALACES[kind];
  const daXian = fact.daXianPalace !== null && domain.includes(fact.daXianPalace);
  const liuNian = domain.includes(fact.liunianPalace)
    || (fact.liunianJiPalace !== null && domain.includes(fact.liunianJiPalace));
  return { daXian, liuNian, points: (daXian ? 1 : 0) + (liuNian ? 1 : 0) };
}

/** 中文宫名补「宫」；其它语言直接查宫位译名。 */
export function palaceLabel(name: string | null, lang: Lang): string {
  if (!name) return '—';
  if (lang === 'zh') return name === '命宫' ? '命宫' : `${name}宫`;
  return palaceName(name, lang);
}

/** 一条事件年份的命盘事实说明，六语。 */
export function eventBasis(fact: EventYearFact, lang: Lang): string {
  const decade = palaceLabel(fact.daXianPalace, lang);
  const yearPalace = palaceLabel(fact.liunianPalace, lang);
  const jiPalace = palaceLabel(fact.liunianJiPalace, lang);
  const ji = fact.liunianJiStar || '—';
  const first = fact.daXianFirst;
  switch (lang) {
    case 'zh':
      return `${fact.year} · 大限 ${decade}${first ? '（本年起限）' : ''} · 流年命宫 ${yearPalace} · 流年化忌 ${ji}→${jiPalace}`;
    case 'ja':
      return `${fact.year}・大限 ${decade}${first ? '（この年から起限）' : ''}・流年の命宮 ${yearPalace}・流年化忌 ${ji}→${jiPalace}`;
    case 'en':
      return `${fact.year} · decade ${decade}${first ? ' (starts this year)' : ''} · annual Life Palace ${yearPalace} · annual Ji ${ji}→${jiPalace}`;
    case 'es':
      return `${fact.year} · década ${decade}${first ? ' (empieza este año)' : ''} · Palacio de la Vida anual ${yearPalace} · Ji anual ${ji}→${jiPalace}`;
    case 'fr':
      return `${fact.year} · décennie ${decade}${first ? ' (commence cette année)' : ''} · Palais de la Vie annuel ${yearPalace} · Ji annuel ${ji}→${jiPalace}`;
    case 'de':
      return `${fact.year} · Dekade ${decade}${first ? ' (beginnt dieses Jahr)' : ''} · Jahres-Lebenspalast ${yearPalace} · Jahres-Ji ${ji}→${jiPalace}`;
    case 'ko':
      return `${fact.year} · 대운 ${decade}${first ? ' (이 해에 시작)' : ''} · 세운 명궁 ${yearPalace} · 세운 화기 ${ji}→${jiPalace}`;
  }
}