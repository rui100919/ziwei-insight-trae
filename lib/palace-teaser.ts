/**
 * 免费版单宫解读：付费墙前先给用户一宫，让他读到一段和自己有关的内容。
 *
 * 为什么单独一个文件、而不是复用 lib/full-report.ts：
 *   那边为了识别格局要 `import 'server-only'` 的模块，一旦被客户端组件引用，
 *   `next build` 会直接失败。这里只依赖 i18n 与星曜白话词典（纯数据），
 *   可以在浏览器里算，不产生任何 AI 调用。
 *
 * 口径：只讲主星，不含辅星、四化、大限——与免费预览盘的边界一致。
 */
import { palaceName, type Lang } from '@/lib/i18n';
import { plainOf } from '@/lib/star-language';

/** 可自选的十二宫：排除「身宫」，它是标记而不是独立宫位。 */
export const PALACE_PICK_ORDER = [
  '命宫', '夫妻', '财帛', '官禄', '迁移', '福德',
  '疾厄', '田宅', '父母', '兄弟', '子女', '仆役',
] as const;

/** 这一宫管什么（只用于开头一句，避免和付费完整报告的逐宫标题重复）。 */
export const AREA: Record<Lang, Record<string, string>> = {
  zh: { 命宫: '你这个人的底色', 夫妻: '亲密关系', 财帛: '钱怎么进出', 官禄: '做事与职业', 迁移: '出门在外的状态', 福德: '内心的松弛感', 疾厄: '身体与压力', 田宅: '住处与家底', 父母: '长辈与支持', 兄弟: '同辈与合作', 子女: '晚辈与作品', 仆役: '朋友与人脉' },
  en: { 命宫: 'your basic nature', 夫妻: 'close relationships', 财帛: 'money in and out', 官禄: 'work and career', 迁移: 'how you are when away from home', 福德: 'your inner ease', 疾厄: 'the body and stress', 田宅: 'home and what you keep', 父母: 'elders and support', 兄弟: 'peers and cooperation', 子女: 'juniors and what you make', 仆役: 'friends and contacts' },
  es: { 命宫: 'tu forma de ser de base', 夫妻: 'las relaciones cercanas', 财帛: 'cómo entra y sale el dinero', 官禄: 'el trabajo y la carrera', 迁移: 'cómo estás fuera de casa', 福德: 'tu tranquilidad interior', 疾厄: 'el cuerpo y el estrés', 田宅: 'el hogar y lo que conservas', 父母: 'los mayores y el apoyo', 兄弟: 'los iguales y la cooperación', 子女: 'los menores y lo que creas', 仆役: 'amistades y contactos' },
  fr: { 命宫: 'votre nature de base', 夫妻: 'les relations proches', 财帛: 'l’argent qui entre et sort', 官禄: 'le travail et la carrière', 迁移: 'votre état loin de chez vous', 福德: 'votre tranquillité intérieure', 疾厄: 'le corps et le stress', 田宅: 'le foyer et ce que vous gardez', 父母: 'les aînés et le soutien', 兄弟: 'les pairs et la coopération', 子女: 'les cadets et ce que vous créez', 仆役: 'les amis et les contacts' },
  de: { 命宫: 'dein grundlegendes Wesen', 夫妻: 'nahe Beziehungen', 财帛: 'Geld, das kommt und geht', 官禄: 'Arbeit und Beruf', 迁移: 'wie du dich außer Haus verhältst', 福德: 'deine innere Gelassenheit', 疾厄: 'Körper und Belastung', 田宅: 'Zuhause und was du bewahrst', 父母: 'Ältere und Unterstützung', 兄弟: 'Gleichgestellte und Zusammenarbeit', 子女: 'Jüngere und was du schaffst', 仆役: 'Freunde und Kontakte' },
  ja: { 命宫: 'あなたの基本的な性質', 夫妻: '親密な関係', 财帛: 'お金の出入り', 官禄: '仕事と職業', 迁移: '家の外での在り方', 福德: '心の余裕', 疾厄: '体とストレス', 田宅: '住まいと蓄え', 父母: '年長者と支え', 兄弟: '同世代と協力', 子女: '後輩と生み出すもの', 仆役: '友人と人脈' },
  ko: { 命宫: '당신의 기본 성향', 夫妻: '가까운 관계', 财帛: '돈의 흐름', 官禄: '일과 직업', 迁移: '집 밖에서의 모습', 福德: '마음의 여유', 疾厄: '몸과 스트레스', 田宅: '집과 살림', 父母: '윗사람과 지원', 兄弟: '동료와 협력', 子女: '아랫사람과 만들어 내는 것', 仆役: '친구와 인맥' },
};

const INTRO: Record<Lang, string> = {
  zh: '这一宫看的是{area}：',
  en: 'This palace looks at {area}: ',
  es: 'Este palacio mira {area}: ',
  fr: 'Ce palais concerne {area} : ',
  de: 'Dieser Palast betrifft {area}: ',
  ja: 'この宮が見るのは{area}です：',
  ko: '이 궁이 보는 것은 {area}입니다. ',
};

const EMPTY: Record<Lang, string> = {
  zh: '这一宫没有落主星。传统上把它看作这一块比较随缘、可塑性大——不必过度解读，顺着自己的情况来就好。',
  en: 'No major star sits in this palace. Traditionally this area is read as open-ended — nothing to over-interpret; go with your own situation.',
  es: 'Aquí no hay ninguna estrella principal. Tradicionalmente esta zona se lee como abierta: no hay que sobreinterpretarla; sigue tu propia situación.',
  fr: 'Aucune étoile majeure ici. Traditionnellement, cette zone est lue comme ouverte : rien à surinterpréter, suivez simplement votre situation.',
  de: 'In diesem Palast steht kein Hauptstern. Traditionell gilt dieser Bereich als offen – nichts zu überinterpretieren; geh einfach von deiner Situation aus.',
  ja: 'この宮には主星がありません。伝統的には、この部分は縛りが少なく可塑性が高いと見なします——深読みせず、自分の状況に合わせれば大丈夫です。',
  ko: '이 궁에는 주성이 없습니다. 전통적으로는 비교적 자유롭고 변화의 폭이 넓은 영역으로 보니, 과하게 해석하지 말고 자신의 상황에 맞게 이해하면 됩니다.',
};

/** 候选列表：label 用盘面上的宫名，与 ChartBoard 上的叫法逐字一致。 */
export function palaceChoices(lang: Lang): { key: string; label: string }[] {
  return PALACE_PICK_ORDER.map((key) => ({ key, label: palaceName(key, lang) }));
}

/** 生成单宫白话；找不到这一宫时返回 null。 */
export function buildPalaceTeaser(
  palaces: { name: string; stars?: { name: string; type?: string }[] }[],
  key: string,
  lang: Lang,
): { key: string; title: string; text: string } | null {
  const palace = palaces.find((p) => p.name.includes(key));
  if (!palace) return null;

  const title = palaceName(key, lang);
  const majors = (palace.stars ?? [])
    .filter((s) => s.type === 'major')
    .map((s) => s.name)
    .filter((n) => Boolean(plainOf(n)));

  if (!majors.length) {
    return { key, title, text: `${INTRO[lang].replace('{area}', AREA[lang][key] ?? title)}${EMPTY[lang]}` };
  }

  const isZh = lang === 'zh';
  const lines = majors.map((n) => {
    const entry = plainOf(n)![lang];
    return isZh ? `${n}（${entry.label}）——${entry.traits}` : `${n} (${entry.label}) — ${entry.traits}`;
  });

  return {
    key,
    title,
    text: `${INTRO[lang].replace('{area}', AREA[lang][key] ?? title)}${lines.join(isZh ? '' : ' ')}`,
  };
}
