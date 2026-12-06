import { NO_MAJOR, plainOf } from '@/lib/star-language';
import { palaceName, type Lang } from '@/lib/i18n';
import type { CandidateChart, CandidateStars } from '@/lib/ziwei/candidates';

/**
 * 候选盘的可核对特征。
 *
 * 每条都只陈述命盘本身推得出、用户能凭自己的生活经验判断真假的内容：
 * 命宫主星的行事风格、身宫的重心、父母宫与兄弟宫所主的平辈 / 长辈特点。
 * 不做吉凶判断，也不给「最可能」的结论——排序只反映用户自己勾选了多少条。
 */
export type CandidateCheckKind = 'ming' | 'shen' | 'parents' | 'siblings';

export interface CandidateCheck {
  /** 作为用户勾选状态的键：`${clock}:${kind}` */
  key: string;
  kind: CandidateCheckKind;
  text: string;
}

const CJK = (lang: Lang) => lang === 'zh' || lang === 'ja';

/** 星曜白话标签；未收录的星跳过，全部未收录时用「空宫」兜底。 */
function labelsOf(stars: string[], lang: Lang): string | null {
  const labels = stars
    .map((name) => plainOf(name)?.[lang].label)
    .filter((label): label is string => Boolean(label));
  if (labels.length === 0) return null;
  return labels.join(CJK(lang) ? '；' : '; ');
}

const starPart = (stars: string[], lang: Lang) => stars.join(CJK(lang) ? '·' : ' · ');

/** 身宫所在宫位对应的「重心」白话；身宫只可能落在这六宫。 */
const SHEN_FOCUS: Record<string, Record<Lang, string>> = {
  命宫: {
    zh: '一生的重心放在自己身上，遇事先自己扛',
    en: 'your centre of gravity stays on yourself — you tend to carry things alone',
    es: 'tu centro de gravedad está en ti: tiendes a cargar las cosas tú solo',
    fr: 'votre centre de gravité reste sur vous : vous portez souvent les choses seul',
    de: 'dein Schwerpunkt liegt bei dir selbst – du trägst die Dinge meist allein',
    ja: '人生の重心は自分自身にあり、物事を一人で抱え込みがち',
    ko: '인생의 중심이 자기 자신에게 있어요. 무슨 일이든 먼저 혼자 짊어지는 편이에요',
  },
  夫妻: {
    zh: '重心落在伴侣与婚姻上，重要决定会先想到两个人',
    en: 'your centre of gravity sits with your partner and marriage — big decisions are made as a pair',
    es: 'tu centro de gravedad está en la pareja y el matrimonio: las decisiones importantes se toman en pareja',
    fr: 'votre centre de gravité se situe dans le couple et le mariage : les grandes décisions se prennent à deux',
    de: 'dein Schwerpunkt liegt bei Partner und Ehe – wichtige Entscheidungen triffst du zu zweit',
    ja: '重心は伴侶と結婚にあり、大事な決断は二人で考える',
    ko: '중심이 반려자와 결혼에 있어요. 중요한 결정은 둘이서 함께 내리는 편이에요',
  },
  财帛: {
    zh: '重心落在赚钱与经营上，对钱和资源格外上心',
    en: 'your centre of gravity sits with earning and managing money — you watch money and resources closely',
    es: 'tu centro de gravedad está en ganar y administrar dinero: te fijas mucho en el dinero y los recursos',
    fr: 'votre centre de gravité se situe dans le fait de gagner et gérer de l’argent : vous y prêtez une grande attention',
    de: 'dein Schwerpunkt liegt beim Verdienen und Verwalten von Geld – du achtest sehr auf Geld und Ressourcen',
    ja: '重心はお金を稼ぎ、やりくりすることにあり、お金や資源をとても気にかける',
    ko: '중심이 돈을 벌고 운용하는 데 있어요. 돈과 자원을 특히 신경 쓰는 편이에요',
  },
  迁移: {
    zh: '重心落在出门、外地与外部人际上，停下来反而容易不安',
    en: 'your centre of gravity sits outside the home — travel, other places and wider circles; staying put makes you restless',
    es: 'tu centro de gravedad está fuera de casa: viajes, otros lugares y círculos más amplios; quedarte quieto te inquieta',
    fr: 'votre centre de gravité se situe hors du foyer : voyages, ailleurs et cercles plus larges ; rester sur place vous agite',
    de: 'dein Schwerpunkt liegt außerhalb des Zuhauses – Reisen, andere Orte und weitere Kreise; stillzustehen macht dich unruhig',
    ja: '重心は外出・よその土地・外の人間関係にあり、じっとしていると落ち着かない',
    ko: '중심이 외출과 다른 지역, 바깥 인맥에 있어요. 가만히 있으면 오히려 불안해져요',
  },
  官禄: {
    zh: '重心落在事业与专业上，工作在你生活里占的分量很重',
    en: 'your centre of gravity sits with work and expertise — career takes a large share of your life',
    es: 'tu centro de gravedad está en el trabajo y la especialidad: la carrera ocupa gran parte de tu vida',
    fr: 'votre centre de gravité se situe dans le travail et l’expertise : la carrière occupe une grande place dans votre vie',
    de: 'dein Schwerpunkt liegt bei Beruf und Fachlichkeit – die Karriere nimmt einen großen Teil deines Lebens ein',
    ja: '重心は仕事と専門性にあり、生活の中で仕事の占める割合が大きい',
    ko: '중심이 일과 전문성에 있어요. 생활에서 일이 차지하는 비중이 커요',
  },
  福德: {
    zh: '重心落在兴趣与精神生活上，日子过得顺不顺心对你很重要',
    en: 'your centre of gravity sits with interests and inner life — whether daily life feels right matters a lot to you',
    es: 'tu centro de gravedad está en los intereses y la vida interior: que el día a día se sienta bien te importa mucho',
    fr: 'votre centre de gravité se situe dans les centres d’intérêt et la vie intérieure : que le quotidien vous convienne compte beaucoup',
    de: 'dein Schwerpunkt liegt bei Interessen und Innenleben – ob sich der Alltag richtig anfühlt, ist dir wichtig',
    ja: '重心は趣味と精神生活にあり、日々が心地よく過ごせるかを大切にする',
    ko: '중심이 취미와 정신생활에 있어요. 하루하루가 마음에 맞는지가 중요한 편이에요',
  },
};

function zhPalace(name: string): string {
  return name === '命宫' ? '命宫' : `${name}宫`;
}

function mingText(chart: CandidateChart, lang: Lang): string {
  const labels = labelsOf(chart.mingMajorStars, lang) ?? NO_MAJOR[lang].label;
  const hasStars = chart.mingMajorStars.length > 0;
  const stars = hasStars ? starPart(chart.mingMajorStars, lang) : '';
  const borrowed = hasStars && chart.mingBorrowed;
  switch (lang) {
    case 'zh':
      return hasStars
        ? `命宫${borrowed ? '无主星，借对宫' : ''}${stars}：${labels}`
        : `命宫无主星：${labels}`;
    case 'ja':
      return hasStars
        ? `命宮${borrowed ? '（空宮・対宮から借用）' : ''}${stars}：${labels}`
        : `命宮に主星なし：${labels}`;
    case 'en':
      return hasStars
        ? `Life Palace${borrowed ? ' (borrowed from the opposite palace)' : ''} · ${stars}: ${labels}`
        : `Life Palace has no major star: ${labels}`;
    case 'es':
      return hasStars
        ? `Palacio de la Vida${borrowed ? ' (tomado del palacio opuesto)' : ''} · ${stars}: ${labels}`
        : `El Palacio de la Vida no tiene estrella principal: ${labels}`;
    case 'fr':
      return hasStars
        ? `Palais de la Vie${borrowed ? ' (emprunté au palais opposé)' : ''} · ${stars} : ${labels}`
        : `Le Palais de la Vie n’a pas d’étoile principale : ${labels}`;
    case 'de':
      return hasStars
        ? `Lebenspalast${borrowed ? ' (vom Gegenüber entliehen)' : ''} · ${stars}: ${labels}`
        : `Der Lebenspalast hat keinen Hauptstern: ${labels}`;
    case 'ko':
      return hasStars
        ? `명궁${borrowed ? ' (공궁, 맞은편 궁에서 빌려옴)' : ''} · ${stars}: ${labels}`
        : `명궁에 주성이 없어요: ${labels}`;
  }
}

function shenText(chart: CandidateChart, lang: Lang): string | null {
  const focus = SHEN_FOCUS[chart.shenPalace]?.[lang];
  if (!focus) return null;
  switch (lang) {
    case 'zh':
      return `身宫在${zhPalace(chart.shenPalace)}：${focus}`;
    case 'ja':
      return `身宮・${palaceName(chart.shenPalace, 'ja')}：${focus}`;
    case 'en':
      return `Body Palace · ${palaceName(chart.shenPalace, 'en')}: ${focus}`;
    case 'es':
      return `Palacio del Cuerpo · ${palaceName(chart.shenPalace, 'es')}: ${focus}`;
    case 'fr':
      return `Palais du Corps · ${palaceName(chart.shenPalace, 'fr')} : ${focus}`;
    case 'de':
      return `Körperpalast · ${palaceName(chart.shenPalace, 'de')}: ${focus}`;
    case 'ko':
      return `신궁 · ${palaceName(chart.shenPalace, 'ko')}: ${focus}`;
  }
}

function relativesText(
  palace: CandidateStars,
  kind: 'parents' | 'siblings',
  lang: Lang,
): string | null {
  const labels = labelsOf(palace.stars, lang);
  if (!labels) return null;
  const stars = starPart(palace.stars, lang);
  const borrowed = palace.borrowed;
  const parents = kind === 'parents';
  switch (lang) {
    case 'zh':
      return parents
        ? `父母宫${borrowed ? '空宫，借对宫' : ''}${stars}，长辈多是这一类：${labels}`
        : `兄弟宫${borrowed ? '空宫，借对宫' : ''}${stars}，平辈多是这一类：${labels}`;
    case 'ja':
      return parents
        ? `父母宮${borrowed ? '（空宮・対宮借用）' : ''}${stars}、目上の人はこのタイプ：${labels}`
        : `兄弟宮${borrowed ? '（空宮・対宮借用）' : ''}${stars}、同世代はこのタイプ：${labels}`;
    case 'en':
      return parents
        ? `Parents Palace · ${stars}${borrowed ? ' (borrowed)' : ''} — your elders fit this: ${labels}`
        : `Siblings Palace · ${stars}${borrowed ? ' (borrowed)' : ''} — your siblings and peers fit this: ${labels}`;
    case 'es':
      return parents
        ? `Palacio de los Padres · ${stars}${borrowed ? ' (tomado)' : ''} — tus mayores encajan en esto: ${labels}`
        : `Palacio de los Hermanos · ${stars}${borrowed ? ' (tomado)' : ''} — tus hermanos y pares encajan en esto: ${labels}`;
    case 'fr':
      return parents
        ? `Palais des Parents · ${stars}${borrowed ? ' (emprunté)' : ''} — vos aînés correspondent à ceci : ${labels}`
        : `Palais de la Fratrie · ${stars}${borrowed ? ' (emprunté)' : ''} — votre fratrie et vos pairs correspondent à ceci : ${labels}`;
    case 'de':
      return parents
        ? `Eltern-Palast · ${stars}${borrowed ? ' (entliehen)' : ''} — deine Älteren passen dazu: ${labels}`
        : `Geschwister-Palast · ${stars}${borrowed ? ' (entliehen)' : ''} — Geschwister und Gleichaltrige passen dazu: ${labels}`;
    case 'ko':
      return parents
        ? `부모궁 · ${stars}${borrowed ? ' (빌려옴)' : ''} — 윗사람은 이런 유형이에요: ${labels}`
        : `형제궁 · ${stars}${borrowed ? ' (빌려옴)' : ''} — 동년배는 이런 유형이에요: ${labels}`;
  }
}

/** 一张候选盘的可核对特征（3–4 条，取决于宫位是否有可读的主星）。 */
export function candidateChecks(chart: CandidateChart, lang: Lang): CandidateCheck[] {
  const items: CandidateCheck[] = [
    { key: `${chart.clock}:ming`, kind: 'ming', text: mingText(chart, lang) },
  ];
  const shen = shenText(chart, lang);
  if (shen) items.push({ key: `${chart.clock}:shen`, kind: 'shen', text: shen });
  const parents = relativesText(chart.parentsPalace, 'parents', lang);
  if (parents) items.push({ key: `${chart.clock}:parents`, kind: 'parents', text: parents });
  const siblings = relativesText(chart.siblingsPalace, 'siblings', lang);
  if (siblings) items.push({ key: `${chart.clock}:siblings`, kind: 'siblings', text: siblings });
  return items;
}