/**
 * 付费完整报告生成：用排盘引擎的真实数据（十二宫、大限、四化）生成结构化详细解读。
 * 全部翻成大白话；只描述倾向，不预测具体事件、不判吉凶、不给人生建议。
 * 演示版用本地模板生成；正式版可把同样的 facts 交给语言模型按此结构撰写。
 *
 * 输出为单语言结构（palaces / daXian / patterns 的字符串都已是目标语言），
 * 不附带双语字段，也不在运行时调用翻译 API。
 */

import { plainOf, plainAux, plainShierShen, plainLiu, parseSiHua, NO_MAJOR, type StarPlain, patternLevelPlain } from '@/lib/star-language';
import { detectPatterns } from '@/lib/ziwei/patterns';
import { jiangQianShenName, suiQianShenName, shierShenLabel } from '@/lib/ziwei/shier-shen';
import { type TimeStatus } from '@/lib/engine';
import { composeCaveats } from '@/lib/caveats';
import type { Lang } from '@/lib/i18n';
import { palaceName } from '@/lib/i18n';

/** 单宫解读：标题与正文都已是目标语言。 */
export type PalaceSection = {
  key: string;
  title: string;
  text: string;
};

/** 大限一段：标签与正文都已是目标语言。 */
export type DaXianSection = { label: string; text: string };

/** 格局与神煞：只取引擎的判定结果，用白话转述，不引古籍或讲义原文。 */
export type PatternsSection = { title: string; text: string; count: number };

export type TopicSection = { key: string; title: string; text: string };

export type FullReportContent = {
  overview: string;
  personality: string;
  palaces: PalaceSection[];
  daXian: DaXianSection[];
  patterns?: PatternsSection;
  currentPhase: string;
  caveats: string;
  /** 04 一句话认识自己 */
  oneLine?: string;
  /** 07 事业 / 财富 / 感情专题 */
  topics?: TopicSection[];
  /** 11 优势与挑战 */
  strength?: { text: string };
};

/** 生成完整报告所需的时间元数据（来自引擎，避免解析多语言 timeNote 文本）。 */
export type FullTimeMeta = { timeStatus: TimeStatus; hasDST: boolean };

type PalaceMeta = { title: string; area: string };

/** 引擎宫位名 → 生活领域的白话标题与引导语（七语言）。 */
const PALACE_META: Record<string, Record<Lang, PalaceMeta>> = {
  命宫: {
    zh: { title: '你这个人的底色', area: '你给人的第一印象和处事底色' },
    en: { title: 'Your core self', area: 'the impression you give and your basic approach' },
    es: { title: 'Tu esencia', area: 'la primera impresión que das y tu forma básica de actuar' },
    fr: { title: 'Votre noyau', area: 'l’impression que vous donnez et votre approche de base' },
    de: { title: 'Dein Kern', area: 'der Eindruck, den du machst, und deine grundlegende Herangehensweise' },
    ja: { title: 'あなたの本質', area: '人に与える第一印象と、物事への基本的な向き合い方' },
    ko: { title: '당신의 본질', area: '사람들에게 주는 첫인상과 일을 처리하는 기본 방식' },
  },
  身宫: {
    zh: { title: '后天活成的样子', area: '你越活越像的样子、后天用在什么地方' },
    en: { title: 'Who you become', area: 'what you grow into and where you invest yourself' },
    es: { title: 'En lo que te conviertes', area: 'en lo que te vas pareciendo más y dónde inviertes tu energía' },
    fr: { title: 'Ce que vous devenez', area: 'ce en quoi vous évoluez et où vous investissez vous-même' },
    de: { title: 'Wer du wirst', area: 'womit du dich im Laufe des Lebens identifizierst und worin du dich investierst' },
    ja: { title: '後天的になる姿', area: '生きていくうちに近づく姿と、後天的に力を注ぐ場所' },
    ko: { title: '후천적으로 이루어지는 모습', area: '살아갈수록 점점 더 닮아가는 모습과 후천적으로 힘을 쏟는 부분' },
  },
  兄弟: {
    zh: { title: '兄弟姐妹与同辈', area: '和兄弟姐妹、同辈相处的模式' },
    en: { title: 'Siblings & peers', area: 'how you relate to siblings and peers' },
    es: { title: 'Hermanos y compañeros', area: 'cómo te relacionas con tus hermanos y tus iguales' },
    fr: { title: 'Frères, sœurs et pairs', area: 'la façon dont vous entrez en relation avec vos frères et sœurs et vos pairs' },
    de: { title: 'Geschwister & Gleichaltrige', area: 'wie du mit Geschwistern und Gleichaltrigen umgehst' },
    ja: { title: '兄弟姉妹と同輩', area: '兄弟姉妹や同輩との付き合い方' },
    ko: { title: '형제자매와 또래', area: '형제자매 및 또래와 어울리는 방식' },
  },
  夫妻: {
    zh: { title: '感情与伴侣', area: '你在亲密关系里的样子' },
    en: { title: 'Love & partnership', area: 'how you show up in close relationships' },
    es: { title: 'Amor y pareja', area: 'cómo eres en las relaciones cercanas' },
    fr: { title: 'Amour et couple', area: 'comment vous vous présentez dans les relations intimes' },
    de: { title: 'Liebe & Partnerschaft', area: 'wie du in engen Beziehungen auftauchst' },
    ja: { title: '恋愛とパートナー', area: '親密な関係の中でのあなたの姿' },
    ko: { title: '연애와 파트너', area: '친밀한 관계 속에서 보이는 당신의 모습' },
  },
  子女: {
    zh: { title: '子女与晚辈', area: '和子女、晚辈、你带的人之间的关系' },
    en: { title: 'Children & younger people', area: 'your relationship with children and those you mentor' },
    es: { title: 'Hijos y jóvenes', area: 'tu relación con los hijos, los más jóvenes y a quienes guías' },
    fr: { title: 'Enfants et plus jeunes', area: 'votre relation avec les enfants, les plus jeunes et ceux que vous guidez' },
    de: { title: 'Kinder & Jüngere', area: 'deine Beziehung zu Kindern, Jüngeren und denen, die du anleitest' },
    ja: { title: '子女と後輩', area: '子ども、後輩、そしてあなたが指導する人との関係' },
    ko: { title: '자녀와 후배', area: '자녀, 후배, 그리고 당신이 이끄는 사람들과 맺는 관계' },
  },
  财帛: {
    zh: { title: '钱与赚钱方式', area: '你怎么看钱、钱通常怎么来' },
    en: { title: 'Money & earning', area: 'how you think about money and how it tends to come in' },
    es: { title: 'Dinero y cómo ganarlo', area: 'cómo ves el dinero y cómo suele llegar' },
    fr: { title: 'Argent et revenus', area: 'comment vous envisagez l’argent et comment il a tendance à arriver' },
    de: { title: 'Geld & Einkommen', area: 'wie du über Geld denkst und wie es meist zu dir kommt' },
    ja: { title: 'お金と稼ぎ方', area: 'お金への考え方と、お金が入ってくる傾向' },
    ko: { title: '돈과 돈 버는 방식', area: '돈을 바라보는 관점과 돈이 들어오는 방식' },
  },
  疾厄: {
    zh: { title: '身体与精力', area: '身体和精力上需要留意的地方' },
    en: { title: 'Body & energy', area: 'what to be mindful of regarding health and energy' },
    es: { title: 'Cuerpo y energía', area: 'qué tener presente sobre la salud y la energía' },
    fr: { title: 'Corps et énergie', area: 'ce qu’il faut surveiller concernant la santé et l’énergie' },
    de: { title: 'Körper & Energie', area: 'was du bezüglich Gesundheit und Energie beachten solltest' },
    ja: { title: '身体とエネルギー', area: '健康や精力で気をつけるべき点' },
    ko: { title: '몸과 에너지', area: '몸과 에너지 면에서 살펴둘 점' },
  },
  迁移: {
    zh: { title: '出门与外面的世界', area: '你到了外面的环境里是什么状态' },
    en: { title: 'Going out & the wider world', area: 'how you are in unfamiliar or public settings' },
    es: { title: 'Salir y el mundo exterior', area: 'cómo te desenvuelves en entornos desconocidos o públicos' },
    fr: { title: 'Sortir et le monde extérieur', area: 'comment vous vous comportez dans des environnements nouveaux ou publics' },
    de: { title: 'Unterwegs & die weite Welt', area: 'wie du dich in unbekannten oder öffentlichen Situationen verhältst' },
    ja: { title: '外出と外の世界', area: '見知らぬ場所や公の場でのあなたの状態' },
    ko: { title: '외출과 바깥세상', area: '바깥 환경에 나갔을 때 보이는 모습' },
  },
  仆役: {
    zh: { title: '朋友与人际', area: '你交朋友、处圈子的风格' },
    en: { title: 'Friends & social circle', area: 'how you make friends and handle your circle' },
    es: { title: 'Amigos y círculo social', area: 'cómo haces amigos y gestionas tu entorno' },
    fr: { title: 'Amis et cercle social', area: 'comment vous vous faites des amis et gérez votre cercle' },
    de: { title: 'Freunde & soziales Umfeld', area: 'wie du Freunde findest und deinen Kreis gestaltest' },
    ja: { title: '友人と人間関係', area: '友人を作り、人間関係の輪を回すスタイル' },
    ko: { title: '친구와 인간관계', area: '친구를 사귀고 인간관계를 풀어가는 스타일' },
  },
  官禄: {
    zh: { title: '事业与工作', area: '你做事、发展事业的路子' },
    en: { title: 'Career & work', area: 'how you work and build a career' },
    es: { title: 'Carrera y trabajo', area: 'cómo trabajas y construyes tu carrera' },
    fr: { title: 'Carrière et travail', area: 'comment vous travaillez et développez votre carrière' },
    de: { title: 'Karriere & Arbeit', area: 'wie du arbeitest und eine Karriere aufbaust' },
    ja: { title: '事業と仕事', area: '仕事の進め方と、事業を築いていく道筋' },
    ko: { title: '커리어와 일', area: '일을 처리하고 커리어를 쌓아가는 방식' },
  },
  田宅: {
    zh: { title: '家与安稳', area: '家庭、住处、让你安心的事' },
    en: { title: 'Home & stability', area: 'family, home, and what makes you feel secure' },
    es: { title: 'Hogar y estabilidad', area: 'la familia, la vivienda y lo que te da seguridad' },
    fr: { title: 'Foyer et stabilité', area: 'la famille, le logement et ce qui vous rassure' },
    de: { title: 'Heimat & Stabilität', area: 'Familie, Zuhause und was dich sicher fühlen lässt' },
    ja: { title: '家庭と安らぎ', area: '家庭、住まい、そして安心を与えてくれるもの' },
    ko: { title: '가정과 안정', area: '가족, 주거, 그리고 마음을 편안하게 해 주는 것' },
  },
  福德: {
    zh: { title: '心情与精神生活', area: '你的心境、兴趣和充电方式' },
    en: { title: 'Mind & wellbeing', area: 'your state of mind, interests and how you recharge' },
    es: { title: 'Mente y bienestar', area: 'tu estado de ánimo, tus intereses y cómo recargas energía' },
    fr: { title: 'Esprit et bien-être', area: 'votre état d’esprit, vos centres d’intérêt et comment vous vous ressourmez' },
    de: { title: 'Seele & Wohlbefinden', area: 'deine Geisteshaltung, Interessen und wie du neue Kraft schöpfst' },
    ja: { title: '心と精神生活', area: 'あなたの心の状態、興味、そして充電の方法' },
    ko: { title: '마음과 정신생활', area: '당신의 마음 상태와 관심사, 그리고 에너지를 충전하는 방식' },
  },
  父母: {
    zh: { title: '父母与长辈', area: '和父母、长辈、上级的关系' },
    en: { title: 'Parents & elders', area: 'your relationship with parents, elders and authority' },
    es: { title: 'Padres y mayores', area: 'tu relación con los padres, los mayores y la autoridad' },
    fr: { title: 'Parents et aînés', area: 'votre relation avec vos parents, vos aînés et les figures d’autorité' },
    de: { title: 'Eltern & Ältere', area: 'deine Beziehung zu Eltern, Älteren und Autoritäten' },
    ja: { title: '父母と目上の人', area: '父母、目上の人、上司との関係' },
    ko: { title: '부모와 윗사람', area: '부모, 윗사람, 상사와의 관계' },
  },
};

const BRANCH_ZH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/** 流曜是运限层的阶段标记，渲染时标明，避免被当成先天星曜。 */
const LIU_MARK: Record<Lang, string> = {
  zh: '运限标记',
  en: 'phase marker',
  es: 'marca de etapa',
  fr: 'marqueur d’étape',
  de: 'Phasenmarker',
  ja: '運限の印',
  ko: '운세 단계 표시',
};

function starLine(names: string[], lang: Lang): string {
  const isZh = lang === 'zh';
  const parts: string[] = [];
  for (const n of names) {
    const main = plainOf(n);
    if (main) {
      const e = main[lang];
      parts.push(isZh ? `${n}（${e.label}）——${e.traits}` : `${n} (${e.label}) — ${e.traits}`);
      continue;
    }
    const aux = plainAux(n);
    if (aux) {
      const e = aux[lang];
      parts.push(isZh ? `${n}（${e.label}）——${e.traits}` : `${n} (${e.label}) — ${e.traits}`);
      continue;
    }
    // 流曜只在运限层出现；数据里若带了流曜名，也给出白话并标明是阶段标记。
    const liu = plainLiu(n, lang);
    if (liu) {
      parts.push(isZh ? `${n}（${LIU_MARK.zh}）——${liu}` : `${n} (${LIU_MARK[lang]}) — ${liu}`);
      continue;
    }
    // 劫煞 / 龙德 等由十二神表覆盖，星曜词条里没有，用神名白话兜底。
    const shen = plainShierShen(n, lang);
    if (shen) parts.push(isZh ? `${n}（${shen.label}）——${shen.traits}` : `${n} (${shen.label}) — ${shen.traits}`);
  }
  // 词典句子自带句号，去掉尾部标点，避免与外层标点叠成「。。」
  const joined = parts.join(' ').trim();
  return joined.replace(/[。.\s]+$/, '');
}

type RawPalace = {
  name: string;
  branch?: number;
  stars?: { name: string; type?: string; brightnessRaw?: string; siHua?: string }[];
  daXianAge?: [number, number];
  isEmpty?: boolean;
  /** 长生十二神（引擎原值） */
  changsheng12?: string;
  /** 博士十二神（引擎原值） */
  boshi12?: string;
};

type RawChart = {
  birthInfo?: { year: number; month: number; day: number };
  palaces?: RawPalace[];
  daXians?: { startAge: number; endAge: number; palaceBranch: number; palaceName: string }[];
  currentAge?: number;
  currentDaXianIndex?: number;
  mingZhu?: string;
  shenZhu?: string;
  wuxingJuName?: string;
  mingGongBranch?: number;
  lunarInfo?: { lunarYear: number; lunarMonth: number; lunarDay: number; yearBranch?: number; yearStem?: number };
};

/** 带前缀/后缀的句式片段，用于把动态内容（星曜列表等）嵌进目标语言句子。 */
type Slot = { prefix: string; suffix: string };

/** 静态模板：占位符用 {k} / {area} / {title} / {theme} 等，运行时 replace。 */
const T = {
  overviewPrefix: {
    zh: '你这张盘的关键词是「{k}」。',
    en: 'The keywords of your chart are "{k}". ',
    es: 'Las palabras clave de tu carta son "{k}". ',
    fr: 'Les mots-clés de votre thème sont « {k} ». ',
    de: 'Die Schlagworte deines Horoskops sind "{k}". ',
    ja: 'この命盤のキーワードは「{k}」です。',
    ko: '이 명반의 핵심 키워드는 “{k}”라고 할 수 있어요. ',
  },
  overviewCoreStars: {
    zh: '核心星曜是{k}。',
    en: 'Core stars: {k}. ',
    es: 'Estrellas principales: {k}. ',
    fr: 'Étoiles principales : {k}. ',
    de: 'Hauptsterne: {k}. ',
    ja: '主星は{k}です。',
    ko: '핵심이 되는 별은 다음과 같아요: {k}. ',
  },
  overviewNoMajor: {
    zh: '核心位置没有落主星。',
    en: 'No major star in the core palace. ',
    es: 'Ninguna estrella principal en la casa central. ',
    fr: 'Aucune étoile principale dans la maison centrale. ',
    de: 'Kein Hauptstern im zentralen Palast. ',
    ja: '核心の宮に主星はありません。',
    ko: '핵심 자리에는 주성이 들어와 있지 않아요. ',
  },
  overviewWuxing: {
    zh: '传统上把它归到{k}。',
    en: "Traditionally it's grouped as {k}. ",
    es: 'Tradicionalmente se agrupa como {k}. ',
    fr: 'Traditionnellement, il est classé sous {k}. ',
    de: 'Traditionell wird es als {k} eingeordnet. ',
    ja: '伝統的には{k}に分類されます。',
    ko: '전통적인 구분으로는 {k}에 속해요. ',
  },
  overviewLunar: {
    zh: '对应农历{k}。',
    en: 'It corresponds to the lunar date {k}. ',
    es: 'Corresponde a la fecha lunar {k}. ',
    fr: 'Cela correspond à la date lunaire {k}. ',
    de: 'Es entspricht dem Monddatum {k}. ',
    ja: '旧暦{k}に対応します。',
    ko: '음력 {k}에 해당해요. ',
  },
  overviewClosing: {
    zh: '下面的详细解读，就是把这些翻译成你日常里的样子。',
    en: 'What follows translates all of this into everyday language.',
    es: 'Lo que sigue traduce todo esto al lenguaje cotidiano.',
    fr: 'Ce qui suit traduit tout cela en langage quotidien.',
    de: 'Im Folgenden wird das in Alltagssprache übersetzt.',
    ja: '以下の詳しい解読は、これらを日常の言葉に翻訳したものです。',
    ko: '이어지는 자세한 해석은 이 내용을 일상의 언어로 옮긴 것이에요.',
  },
  personalityShen: {
    zh: ' 后天你越来越活成的样子，则和「{k}」代表的方向有关。',
    en: ' Over time you grow more into the direction of {k}. ',
    es: ' Con el tiempo te vas pareciendo más a la dirección que representa {k}. ',
    fr: ' Avec le temps, vous évoluez davantage dans la direction représentée par {k}. ',
    de: ' Mit der Zeit entwickelst du dich stärker in die Richtung, die {k} repräsentiert. ',
    ja: ' 後天的にあなたが近づいていく姿は、「{k}」が表す方向と関係しています。',
    ko: ' 한편 후천적으로 살아갈수록 점점 더 가까워지는 모습은 “{k}”에 담긴 방향과 관련이 있어요.',
  },
  personalityClosing: {
    zh: ' 记住这只是倾向，你身上从来不止这一面。',
    en: ' These are tendencies, never the whole of you.',
    es: ' Son tendencias, nunca la totalidad de quien eres.',
    fr: ' Ce sont des tendances, jamais la totalité de qui vous êtes.',
    de: ' Das sind Tendenzen, nie das Ganze deiner Person.',
    ja: ' これらは傾向に過ぎず、あなたの全てでは決してありません。',
    ko: ' 이것은 어디까지나 하나의 경향일 뿐이라는 점을 기억하세요. 당신에게는 언제나 이보다 더 많은 면이 있어요.',
  },
  personalityNoMajorSuffix: {
    zh: ' 你身上从来不止一种样子，这反而是你的余地。',
    en: ' That leaves you room to be more than one thing.',
    es: ' Eso te deja espacio para ser más de una cosa.',
    fr: ' Cela vous laisse de la place pour être plus qu’une seule chose.',
    de: ' Das lässt dir Raum, mehr als nur eine Sache zu sein.',
    ja: ' それはあなたが一つの姿に縛られない余地でもあります。',
    ko: ' 당신이라는 사람은 한 가지 모습으로 다 담기지 않고, 오히려 그만큼 여유가 있는 셈이에요.',
  },
  palaceEmpty: {
    zh: '这一宫没有落主要星曜，传统上把它看作这一块比较随缘、可塑性大——不必特别解读，顺着自己的情况来就好。',
    en: 'No major stars here. Traditionally this area is read as open-ended — nothing to over-interpret; just go with your own situation.',
    es: 'Aquí no hay estrellas principales. Tradicionalmente esta zona se lee como abierta: no hay que sobreinterpretarla; sigue tu propia situación.',
    fr: 'Aucune étoile majeure ici. Traditionnellement, cette zone est lue comme ouverte – rien à surinterpréter ; suivez simplement votre propre situation.',
    de: 'Keine Hauptsterne hier. Traditionell wird dieser Bereich als offen gelesen – nichts zu überinterpretieren; geh einfach deinen Weg.',
    ja: 'この宮に主星はありません。伝統的には、この部分は縛りが少なく可塑性が高いと見なします——特に深読みする必要はなく、自分の状況に合わせれば大丈夫です。',
    ko: '이 궁에는 주성이 들어와 있지 않아요. 전통적으로는 이 영역을 비교적 자유롭고 변화의 폭이 넓은 부분으로 여기는데, 특별히 해석을 얹을 필요는 없으니 자신의 상황에 맞게 이해하면 돼요.',
  },
  palaceIntro: {
    zh: '说到{area}：',
    en: 'Regarding {area}: ',
    es: 'En cuanto a {area}: ',
    fr: 'En ce qui concerne {area} : ',
    de: 'Was {area} betrifft: ',
    ja: '{area}について言うと：',
    ko: '{area}에 대해 살펴볼게요. ',
  },
  palaceClosings: [
    {
      zh: '把这些放在一起，{title}就成了一条清楚的线。',
      en: 'Taken together, {title} forms a clear thread.',
      es: 'En conjunto, {title} forma un hilo claro.',
      fr: 'Ensemble, {title} forme un fil clair.',
      de: 'Zusammengenommen bildet {title} einen klaren Faden.',
      ja: 'まとめると、「{title}」は一筋の線になります。',
      ko: '이런 내용을 한데 모아 보면 {title} 부분이 하나의 또렷한 흐름으로 이어져요.',
    },
    {
      zh: '这些特质落在同一个位置，说的是同一件事。',
      en: 'These traits share one place in the chart, and they speak of one thing.',
      es: 'Estos rasgos comparten una misma posición y hablan de lo mismo.',
      fr: 'Ces traits partagent une même position et parlent de la même chose.',
      de: 'Diese Eigenschaften teilen sich einen Platz und sprechen von einer Sache.',
      ja: 'これらの特質は同じ位置にあり、同じことを語っています。',
      ko: '이 성질들은 명반의 같은 자리에 모여 있고, 결국 같은 이야기를 가리키고 있어요.',
    },
    {
      zh: '几颗星聚在这里，指向的是同一种倾向。',
      en: 'Several stars gather here, all leaning the same way.',
      es: 'Varias estrellas se reúnen aquí y apuntan en la misma dirección.',
      fr: 'Plusieurs astres se rejoignent ici et vont dans la même direction.',
      de: 'Mehrere Sterne versammeln sich hier und weisen in eine Richtung.',
      ja: 'いくつかの星がここに集まり、同じ方向を示しています。',
      ko: '여러 별이 이 자리에 모여 있지만, 가리키는 경향은 한 가지로 같아요.',
    },
  ],
  daXianThemeFallback: {
    zh: '相对平静、按部就班',
    en: 'quieter, steady-going',
    es: 'más tranquilo, siguiendo el ritmo',
    fr: 'plus calme, régulier',
    de: 'ruhiger, beständig',
    ja: '比較的穏やかで、順調に進む',
    ko: '비교적 차분하고 순조로운 흐름',
  },
  daXianFarNote: {
    zh: '（排位）',
    en: ' (slot only)',
    es: ' (solo casilla)',
    fr: ' (case uniquement)',
    de: ' (nur Slot)',
    ja: '（枠のみ）',
    ko: ' (자리 표시만)',
  },
  daXianFarText: {
    zh: '这一段只是十二格排满后落在「{k}」上的位置，没有现实参考价值——列出来是为了让十二宫的循环完整，不代表会活到这个岁数。',
    en: 'This slot simply lands on {k} once the twelve-palace cycle is filled. It has no practical relevance — it’s listed only to complete the cycle, not as a lifespan prediction.',
    es: 'Este tramo solo cae en {k} una vez completado el ciclo de las doce casas. No tiene relevancia práctica: se lista solo para completar el ciclo, no como predicción de longevidad.',
    fr: 'Cette étape tombe simplement sur {k} une fois le cycle des douze maisons rempli. Elle n’a aucune pertinence pratique : elle n’est listée que pour compléter le cycle, pas comme une prédiction de longévité.',
    de: 'Dieser Abschnitt fällt nur auf {k}, sobald der Zyklus der zwölf Paläste gefüllt ist. Er hat keine praktische Bedeutung – er dient nur der Vervollständigung des Zyklus, keiner Lebenserwartungsprognose.',
    ja: 'この区間は、十二宮のサイクルを埋めた結果「{k}」に位置するだけで、現実的な参考にはなりません——十二宮の循環を完整にするために載せているだけで、その年齢まで生きることを意味するものではありません。',
    ko: '이 구간은 열두 칸을 모두 채운 뒤 {k}에 해당하는 자리에 놓인 것일 뿐, 실제로 참고할 만한 의미는 없어요. 열두 궁의 순환을 완전하게 보여 주기 위해 표기한 것이지, 수명에 관한 예측이 아니에요.',
  },
  daXianOpening: {
    zh: '这十年主题偏向「{theme}」，对应的生活面是{area}。',
    en: 'The theme leans toward "{theme}", around {area}. ',
    es: 'El tema de esta década se inclina hacia «{theme}», en torno a {area}. ',
    fr: 'Le thème de cette décennie penche vers « {theme} », autour de {area}. ',
    de: 'Das Thema dieser Dekade tendiert zu „{theme}“, rund um {area}. ',
    ja: 'この十年のテーマは「{theme}」に偏り、対応する生活面は{area}です。',
    ko: '이 10년의 주제는 “{theme}”쪽으로 기울어 있고, 대응되는 생활 영역은 {area}에 해당해요. ',
  },
  daXianClosings: [
    {
      zh: '把它当作这段时间心力流向的提示，读起来会更贴近它的本意。',
      en: 'Read it as a hint of where your energy may flow in this period.',
      es: 'Léelo como una pista de hacia dónde puede fluir tu energía en esta etapa.',
      fr: 'Lisez-le comme une indication de là où votre énergie peut s’écouler pendant cette période.',
      de: 'Lies es als Hinweis darauf, wohin deine Energie in dieser Zeit fließen kann.',
      ja: 'この時期に力が向かう先のヒントとして読むと、より自然に受け取れます。',
      ko: '이 시기에 당신의 힘이 어느 쪽으로 흐를 수 있을지에 대한 힌트로 받아들이면, 본래의 뜻에 더 가깝게 읽을 수 있어요.',
    },
    {
      zh: '十年只是一个粗略的刻度，真正的节奏由你自己走出来。',
      en: 'A decade is only a rough scale; the real pace is yours to set.',
      es: 'Una década es solo una escala aproximada; el ritmo real lo marcas tú.',
      fr: 'Une décennie n’est qu’une échelle approximative ; le rythme réel vous appartient.',
      de: 'Ein Jahrzehnt ist nur ein grober Maßstab; das eigentliche Tempo bestimmst du.',
      ja: '十年はおおよその目安にすぎず、実際のペースはあなたが決めるものです。',
      ko: '10년이라는 구간은 대략적인 눈금일 뿐이고, 실제 리듬은 당신 자신이 만들어 가는 것이에요.',
    },
  ],
  oneLine: {
    zh: '一句话认识你：{labels}。这也是别人最先感受到的你，你最顺手的本事是{talent}',
    en: 'In one line: {labels}. That is what people feel first about you, and your natural strength is {talent}',
    es: 'En una línea: {labels}. Es lo primero que los demás perciben de ti, y tu fuerza natural es {talent}',
    fr: 'En une phrase : {labels}. C’est ce que les autres perçoivent d’abord de vous, et votre force naturelle est {talent}',
    de: 'In einem Satz: {labels}. Das spüren andere zuerst an dir, und deine natürliche Stärke ist {talent}',
    ja: '一言で言えば：{labels}。これが人から最初に感じられるあなたで、自然に発揮できる力は{talent}',
    ko: '당신을 한마디로 소개하면 이렇게 돼요: {labels}. 이것이 다른 사람들이 가장 먼저 느끼는 당신의 모습이에요. 그리고 당신이 가장 자연스럽게 발휘하는 재능은 다음과 같아요: {talent}',
  },
  oneLineEmpty: {
    zh: '这张盘的主星分布比较平均，没有被某一种气质独占——你更像是在不同场合切换不同的一面。',
    en: 'The major stars here are fairly evenly spread, with no single temperament taking over — you tend to shift between different sides depending on the setting.',
    es: 'Las estrellas principales están bastante repartidas y ningún temperamento domina: sueles cambiar de lado según el contexto.',
    fr: 'Les astres majeurs sont assez répartis, sans qu’un tempérament domine : vous changez de facette selon le contexte.',
    de: 'Die Hauptsterne sind recht gleichmäßig verteilt, kein Temperament dominiert – du wechselst je nach Situation zwischen verschiedenen Seiten.',
    ja: '主星の配置は比較的均等で、一つの気質が独占しているわけではありません。場面によって違う一面を出すタイプです。',
    ko: '이 명반에서는 주성이 비교적 고르게 분포해 있어서 어느 한 가지 기질이 전체를 차지하지 않아요. 장면에 따라 서로 다른 모습을 오가는 편에 가까워요.',
  },
  topicLead: {
    zh: '{title}这一块，主星呈现出来的气质是{labels}。',
    en: 'In {title}, the main stars read as: {labels}. ',
    es: 'En {title}, las estrellas principales se leen así: {labels}. ',
    fr: 'Dans {title}, les astres majeurs se lisent ainsi : {labels}. ',
    de: 'In {title} lesen sich die Hauptsterne so: {labels}. ',
    ja: '{title}では、主星はこう表れます：{labels}。',
    ko: '{title}에서는 주성이 이런 기질로 드러나요: {labels}. ',
  },
  topicEmpty: {
    zh: '这一宫没有主星，传统上看作随缘、弹性较大，不必硬套一种解释。',
    en: 'No major star here. Traditionally this area is read as open-ended, without one fixed interpretation.',
    es: 'Aquí no hay estrella principal. Tradicionalmente se lee como abierta, sin una interpretación fija.',
    fr: 'Aucun astre majeur ici. Traditionnellement, cette zone est lue comme ouverte, sans interprétation figée.',
    de: 'Kein Hauptstern hier. Traditionell wird dieser Bereich als offen gelesen, ohne feste Deutung.',
    ja: 'この宮に主星はありません。伝統的には縛りが少なく、一つの解釈に固定しないと見ます。',
    ko: '이 궁에는 주성이 들어와 있지 않아요. 전통적으로는 틀에 박히지 않고 유연하게 읽히는 부분이라, 하나의 해석을 억지로 끼워 맞출 필요는 없어요.',
  },
  topicQCareer: {
      zh: '如果只保留一件让你真正有成就感的事，会是哪一件？',
      en: 'If you kept only one thing that truly gives you a sense of achievement, what would it be?',
      es: 'Si conservaras solo una cosa que de verdad te dé satisfacción, ¿cuál sería?',
      fr: 'S’il ne devait rester qu’une chose qui vous procure un vrai sentiment d’accomplissement, laquelle serait-ce ?',
      de: 'Wenn nur eine Sache bliebe, die dir wirklich Erfüllung gibt – welche wäre es?',
      ja: '本当に達成感を得られることを一つだけ残すなら、何を残しますか。',
      ko: '진짜 성취감을 느낄 수 있는 일을 단 하나만 남긴다면 어떤 일을 남기겠어요?',
    },
  topicQWealth: {
      zh: '你更在意钱带来的安全感，还是它带来的选择权？',
      en: 'Do you care more about the security money brings, or the options it opens?',
      es: '¿Te importa más la seguridad que da el dinero o las opciones que abre?',
      fr: 'Ce qui compte le plus pour vous : la sécurité que l’argent apporte, ou les choix qu’il ouvre ?',
      de: 'Was zählt für dich mehr: die Sicherheit, die Geld gibt, oder die Möglichkeiten, die es eröffnet?',
      ja: 'お金に求めるのは安心感ですか、それとも選べる自由ですか。',
      ko: '당신에게 더 중요한 것은 돈이 주는 안정감인가요, 아니면 돈이 열어 주는 선택지인가요?',
    },
  topicQLove: {
    zh: '在亲密关系里，你最希望被对方看见的是什么？',
    en: 'In close relationships, what do you most want the other person to see in you?',
    es: 'En las relaciones cercanas, ¿qué quieres que la otra persona vea sobre todo en ti?',
    fr: 'Dans une relation proche, qu’aimeriez-vous surtout que l’autre voie en vous ?',
    de: 'In engen Beziehungen: Was soll der andere vor allem in dir sehen?',
    ja: '親密な関係で、相手に一番見てほしいのはあなたのどんなところですか。',
    ko: '친밀한 관계에서 상대가 당신의 어떤 점을 가장 알아 주기를 바라나요?',
  },
  strengthLead: {
    zh: '你的优势集中在{labels}。',
    en: 'Your strengths gather around {labels}.',
    es: 'Tus fortalezas se concentran en {labels}.',
    fr: 'Vos forces se concentrent autour de {labels}.',
    de: 'Deine Stärken bündeln sich um {labels}.',
    ja: 'あなたの強みは{labels}に集まっています。',
    ko: '당신의 강점은 다음과 같은 면에 모여 있어요: {labels}.',
  },
  strengthChallenge: {
    zh: '需要留意的是{stars}带来的拉扯：它让你敏锐，也容易让你消耗自己。',
    en: 'Worth watching is the pull from {stars}: it sharpens you, and it can also drain you.',
    es: 'Conviene vigilar la tensión de {stars}: te agudiza y también puede desgastarte.',
    fr: 'À surveiller : la tension liée à {stars} ; elle vous affûte et peut aussi vous épuiser.',
    de: 'Zu beachten ist die Spannung durch {stars}: Sie schärft dich und kann dich auch zehren.',
    ja: '気をつけたいのは{stars}がもたらす揺れです。鋭さを与える一方で、自分を消耗させやすい面があります。',
    ko: '유의할 점은 {stars} 성향이 가져오는 긴장이에요. 이 성향은 당신의 감각을 예리하게 해 주는 동시에, 스스로를 소진시키기도 쉽게 만들어요.',
  },
  strengthClosing: {
    zh: '优势不需要夸张，能稳定用出来，就是你真正的底牌。',
    en: 'Strengths need no exaggeration; used steadily, they are your real hand.',
    es: 'Las fortalezas no necesitan exageración: usadas con constancia, son tu mejor carta.',
    fr: 'Les forces n’ont pas besoin d’exagération : utilisées avec constance, elles sont votre vrai atout.',
    de: 'Stärken brauchen keine Übertreibung; beständig genutzt sind sie dein wahres Ass.',
    ja: '強みは誇張する必要はありません。安定して使えることが、あなたの本当の切り札です。',
    ko: '강점은 과장할 필요가 없고, 꾸준히 안정적으로 발휘할 수 있다면 그것이 바로 당신의 진짜 힘이에요.',
  },
  currentPhaseYes: {
    zh: '按引擎的计算，你现在大约 {age} 岁（虚岁），正走在「{label}」这一段。{text}',
    en: 'By the engine, you’re around {age} (East Asian age reckoning), in the phase "{label}". {text}',
    es: 'Según el motor, tienes unos {age} años (edad tradicional china) y estás en la etapa «{label}». {text}',
    fr: 'Selon le moteur, vous avez environ {age} ans (décompte traditionnel est-asiatique), dans la phase « {label} ». {text}',
    de: 'Der Berechnung zufolge bist du etwa {age} (ostasiatische Alterszählung) in der Phase „{label}“. {text}',
    ja: 'エンジンの計算によると、あなたは現在約{age}歳（数え年）で、「{label}」の段階にいます。{text}',
    ko: '계산 결과에 따르면 지금은 약 {age}세(세는 나이)이고, “{label}” 구간을 지나는 중이에요. {text}',
  },
  currentPhaseNo: {
    zh: '按引擎的计算，你现在大约 {age} 岁（虚岁）。具体处在哪一段大限，请以排盘页面为准。',
    en: 'By the engine, you’re around {age} (East Asian age reckoning). Check the chart page for the exact phase.',
    es: 'Según el motor, tienes unos {age} años (edad tradicional china). Consulta la página del cálculo para la etapa exacta.',
    fr: 'Selon le moteur, vous avez environ {age} ans (décompte traditionnel est-asiatique). Consultez la page du calcul pour l’étape exacte.',
    de: 'Der Berechnung zufolge bist du etwa {age} (ostasiatische Alterszählung). Die genaue Phase findest du auf der Chart-Seite.',
    ja: 'エンジンの計算によると、あなたは現在約{age}歳（数え年）です。具体的にどの大限にいるかは、排盤ページで確認してください。',
    ko: '계산 결과에 따르면 지금은 약 {age}세(세는 나이)로 나타나요. 지금 어느 대운 구간에 있는지는 명반 페이지에서 확인해 주세요.',
  },
  patternsTitle: {
    zh: '组合起来看',
    en: 'The bigger picture',
    es: 'Visión de conjunto',
    fr: 'Vue d’ensemble',
    de: 'Das Gesamtbild',
    ja: '全体を見る',
    ko: '전체 조합으로 보기',
  },
  patternsIntro: {
    zh: '排盘引擎还看了这张盘的「格局」——也就是几颗星凑在一起形成的整体组合。{tone}',
    en: 'The engine also looked at chart patterns — combinations of stars that form a bigger picture. {tone}',
    es: 'El motor también analizó los «patrones» de la carta: combinaciones de estrellas que forman un conjunto. {tone}',
    fr: 'Le moteur a aussi examiné les « configurations » du thème – des combinaisons d’étoiles qui forment un ensemble. {tone}',
    de: 'Der Engine hat auch die „Muster“ des Horoskops betrachtet – Kombinationen von Sternen, die ein größeres Ganzes ergeben. {tone}',
    ja: '排盤エンジンはこの命盤の「格局」——複数の星が集まってできる全体的な組み合わせ——も見ています。{tone}',
    ko: '계산 과정에서는 이 명반의 “격국”도 함께 살펴봤어요. 격국은 여러 별이 모여 하나의 전체적인 조합을 이루는 것을 말해요. {tone}',
  },
  patternsShen: {
    zh: ' 传统上命宫还会带几个星神（{k}）。这些多是看岁运、看阶段的标记，不是先天性格；当作古人给命盘做的备注就好，不必当成对你的定义。',
    en: ' Traditionally your core palace also carries a few markers ({k}). Most describe stage or yearly-cycle positions rather than inborn character — treat them as old notes on the chart, not as a definition of you. ',
    es: ' Tradicionalmente, tu palacio central también lleva algunos marcadores ({k}). La mayoría describe etapas o posiciones del ciclo anual, no el carácter de nacimiento: tómalos como notas antiguas de la carta, no como una definición de ti. ',
    fr: ' Traditionnellement, votre palais central porte aussi quelques marqueurs ({k}). La plupart décrivent des étapes ou des positions du cycle annuel, non le caractère de naissance : voyez-les comme de vieilles notes sur le thème, non comme une définition de vous. ',
    de: ' Traditionell trägt dein Kernpalast auch ein paar Markierungen ({k}). Die meisten beschreiben Etappen oder Positionen im Jahreszyklus, nicht den angeborenen Charakter – betrachte sie als alte Notizen zum Horoskop, nicht als Definition deiner selbst. ',
    ja: ' 伝統的には、命宮にいくつかの星神（{k}）も添えられます。多くは歳運や段階の位置を示すもので、生まれつきの性格ではありません。古人が命盤に付けた覚え書き程度に受け止め、あなたを定義するものとは考えないでください。',
    ko: ' 전통적으로 명궁에는 몇 가지 신살({k})이 함께 붙기도 해요. 이들은 대개 세운이나 운의 단계를 살피는 표시로, 타고난 성격을 뜻하는 것은 아니에요. 옛사람이 명반에 남긴 메모 정도로 받아들이고, 당신을 규정하는 말로 여기지 않아도 돼요.',
  },
} satisfies Record<string, Record<Lang, string> | Array<Record<Lang, string>>>;

/** 主星/辅星/四化嵌入句的前缀与后缀（七语言）。 */
const SLOT: Record<'majors' | 'aux' | 'sihua', Record<Lang, Slot>> = {
  majors: {
    zh: { prefix: '这里有', suffix: '。' },
    en: { prefix: '', suffix: '. ' },
    es: { prefix: 'Aquí tienes ', suffix: '. ' },
    fr: { prefix: 'Ici, ', suffix: '. ' },
    de: { prefix: 'Hier sind ', suffix: '. ' },
    ja: { prefix: 'ここには', suffix: '。' },
    ko: { prefix: '이 자리에는 이런 별이 들어와 있어요: ', suffix: '. ' },
  },
  aux: {
    zh: { prefix: '另外', suffix: '。' },
    en: { prefix: 'Also ', suffix: '. ' },
    es: { prefix: 'Además ', suffix: '. ' },
    fr: { prefix: 'De plus ', suffix: '. ' },
    de: { prefix: 'Außerdem ', suffix: '. ' },
    ja: { prefix: 'さらに', suffix: '。' },
    ko: { prefix: '이 밖에 이런 별도 함께 있어요: ', suffix: '. ' },
  },
  sihua: {
    zh: { prefix: '还标出了', suffix: '。' },
    en: { prefix: 'Marked: ', suffix: '. ' },
    es: { prefix: 'Señalado: ', suffix: '. ' },
    fr: { prefix: 'Marqué : ', suffix: '. ' },
    de: { prefix: 'Markiert: ', suffix: '. ' },
    ja: { prefix: '次が示されています：', suffix: '。' },
    ko: { prefix: '다음과 같은 사화도 표시되어 있어요: ', suffix: '. ' },
  },
};

/** 生成完整报告；输入引擎原始 chart、已算好的 timeNote、目标语言与时间元数据。 */
export function generateFullReading(
  raw: unknown,
  timeNote: string,
  lang: Lang,
  timeMeta: FullTimeMeta,
): FullReportContent {
  void timeNote; // timeNote 仅作兼容留参；分支逻辑改用 timeStatus / hasDST 元数据
  const L = (r: Record<Lang, string>): string => r[lang];
  const sub = (r: Record<Lang, string>, map: Record<string, string>): string => {
    let s = r[lang];
    for (const [k, v] of Object.entries(map)) s = s.replace(`{${k}}`, v);
    return s;
  };

  const chart = raw as RawChart;
  const palaces = chart.palaces ?? [];
  const majorOf = (p: RawPalace) => (p.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name);
  const auxOf = (p: RawPalace) => (p.stars ?? []).filter((s) => s.type !== 'major').map((s) => s.name);

  const ming = palaces.find((p) => p.name.includes('命宫'));
  const majorNames = ming ? majorOf(ming) : [];
  const mainInfos = majorNames.map((n) => plainOf(n)).filter((p): p is StarPlain => Boolean(p));
  const keywords = mainInfos.map((s) => s[lang].label).join(lang === 'zh' ? '、' : ' + ') || NO_MAJOR[lang].label;

  const lunar = chart.lunarInfo
    ? (lang === 'zh'
        ? `${chart.lunarInfo.lunarYear}年${chart.lunarInfo.lunarMonth}月${chart.lunarInfo.lunarDay}日`
        : `${chart.lunarInfo.lunarYear}-${String(chart.lunarInfo.lunarMonth).padStart(2, '0')}-${String(chart.lunarInfo.lunarDay).padStart(2, '0')}`)
    : '';

  const overview =
    sub(T.overviewPrefix, { k: keywords }) +
    (majorNames.length
      ? sub(T.overviewCoreStars, { k: majorNames.join(lang === 'zh' ? '、' : ', ') })
      : L(T.overviewNoMajor)) +
    (chart.wuxingJuName ? sub(T.overviewWuxing, { k: chart.wuxingJuName }) : '') +
    (lunar ? sub(T.overviewLunar, { k: lunar }) : '') +
    L(T.overviewClosing);

  const personality = mainInfos.length
    ? `${mainInfos.map((s) => s[lang].traits).join(lang === 'zh' ? '' : ' ')}` +
      (chart.shenZhu ? sub(T.personalityShen, { k: chart.shenZhu }) : '') +
      L(T.personalityClosing)
    : `${NO_MAJOR[lang].traits}` + L(T.personalityNoMajorSuffix);

  // 十二宫逐宫：只取最有信息量的宫，避免把 12 个空宫都写成废话。
  const palaceOrder = ['命宫', '身宫', '夫妻', '财帛', '官禄', '迁移', '福德', '疾厄', '田宅', '父母', '兄弟', '子女', '仆役'];
  const palaceSections: PalaceSection[] = [];
  for (const [pi, key] of palaceOrder.entries()) {
    const p = palaces.find((x) => x.name.includes(key));
    if (!p) continue;
    const metaLang = PALACE_META[key]?.[lang];
    if (!metaLang) continue;
    const majors = majorOf(p);
    const auxs = auxOf(p).slice(0, 3);
    const sihua = (p.stars ?? []).filter((s) => s.siHua).map((s) => `${s.name}${s.siHua}`);
    const hasInfo = majors.length || auxs.length || sihua.length;
    if (!hasInfo) {
      palaceSections.push({ key, title: metaLang.title, text: L(T.palaceEmpty) });
      continue;
    }
    const sihuaSlot = SLOT.sihua[lang];
    const sihuaList = sihua
      .map((s) => { const q = parseSiHua(s); return q ? `${q.star}${lang === 'zh' ? '——' : ' — '}${q.plain[lang]}` : s; })
      .join(lang === 'zh' ? '；' : '; ');
    const text =
      sub(T.palaceIntro, { area: metaLang.area }) +
      (majors.length ? `${SLOT.majors[lang].prefix}${starLine(majors, lang)}${SLOT.majors[lang].suffix}` : '') +
      (auxs.length ? `${SLOT.aux[lang].prefix}${starLine(auxs, lang)}${SLOT.aux[lang].suffix}` : '') +
      (sihua.length ? `${sihuaSlot.prefix}${sihuaList}${sihuaSlot.suffix}` : '') +
      sub(T.palaceClosings[pi % 3], { title: metaLang.title });
    palaceSections.push({ key, title: metaLang.title, text });
  }

  // 大限：每十年一个阶段，取该阶段宫位的星曜翻译，只讲主题不讲事件。
  // 年龄前缀与单位按语言分别写成映射，避免嵌套三元把英文错落到德文 Jahre。
  const AGE_PREFIX: Record<Lang, string> = { zh: '', ja: '', ko: '', en: 'Age ', es: 'Edad ', fr: 'Âge ', de: 'Alter ' };
  const AGE_UNIT: Record<Lang, string> = { zh: ' 岁', ja: '歳', ko: '세', en: ' years', es: ' años', fr: ' ans', de: ' Jahre' };
  // 宫名：zh / ja 沿用汉字（日文同字），其余语言用 PALACE_META 的本地化标题，不在西/法/德文里露出中文。
  const palaceNameIn = (name: string) =>
    lang === 'zh' || lang === 'ja' ? name : (PALACE_META[name]?.[lang]?.title ?? name);
  const daXianSections: DaXianSection[] = (chart.daXians ?? []).map((d, di) => {
    const p = palaces.find((x) => x.branch === d.palaceBranch);
    const majors = p ? majorOf(p) : [];
    const plain = majors.map((n) => plainOf(n)).filter((x): x is StarPlain => Boolean(x));
    const theme = plain.length ? plain.map((s) => s[lang].label).join(lang === 'zh' ? '、' : ' + ') : L(T.daXianThemeFallback);
    const farOut = d.startAge >= 95;
    const label = `${AGE_PREFIX[lang]}${d.startAge}–${d.endAge}${AGE_UNIT[lang]} · ${palaceNameIn(d.palaceName)}${farOut ? L(T.daXianFarNote) : ''}`;
    if (farOut) {
      return { label, text: sub(T.daXianFarText, { k: palaceNameIn(d.palaceName) }) };
    }
    const areaLang = PALACE_META[d.palaceName]?.[lang]?.area ?? d.palaceName;
    const text =
      sub(T.daXianOpening, { theme, area: areaLang }) +
      (majors.length ? `${SLOT.majors[lang].prefix}${starLine(majors, lang)}${SLOT.majors[lang].suffix}` : '') +
      L(T.daXianClosings[di % 2]);
    return { label, text };
  });

  const idx = typeof chart.currentDaXianIndex === 'number' ? chart.currentDaXianIndex : -1;
  const cur = idx >= 0 ? daXianSections[idx] : undefined;
  const age = chart.currentAge;
  const currentPhase = cur
    ? sub(T.currentPhaseYes, { age: String(age ?? ''), label: cur.label, text: cur.text })
    : sub(T.currentPhaseNo, { age: String(age ?? '') });

  // 格局与神煞：引擎负责判定「命中了什么」，我们只把它翻成白话，不引用古籍/讲义原文。
  // 格局名本身是传统术语，这里刻意不逐个列出，只讲整体倾向，避免又把术语堆回给用户。
  let patternsSection: PatternsSection | undefined;
  try {
    const hits = detectPatterns(raw as Parameters<typeof detectPatterns>[0]);
    const levels = hits.map((p) => p.level);
    const high = levels.filter((l) => l === 'excellent' || l === 'good').length;
    const caution = levels.filter((l) => l === 'caution').length;
    const mingBranch = typeof chart.mingGongBranch === 'number'
      ? chart.mingGongBranch
      : (ming?.branch ?? 0);
    const yearBranch = chart.lunarInfo?.yearBranch;
    const shenNames: string[] = [];
    if (typeof yearBranch === 'number') {
      shenNames.push(jiangQianShenName(yearBranch, mingBranch));
      shenNames.push(suiQianShenName(yearBranch, mingBranch));
    }
    if (ming?.changsheng12) shenNames.push(ming.changsheng12);
    if (ming?.boshi12) shenNames.push(ming.boshi12);
    // 四组神名可能重名（如小耗 / 官符 / 病符），去重后再逐条说明。
    const shenPlain = Array.from(new Set(shenNames)).map((n) => {
      const label = shierShenLabel(n, lang);
      const p = plainShierShen(n, lang);
      if (!p) return label;
      const traits = p.traits.replace(/[。.]\s*$/, '');
      return lang === 'zh' || lang === 'ja'
        ? `${label}（${p.label}）——${traits}`
        : `${label} (${p.label}) — ${traits}`;
    });
    const tone = patternLevelPlain(high, caution, hits.length, lang);
    const text = sub(T.patternsIntro, { tone }) +
      (shenPlain.length ? sub(T.patternsShen, { k: shenPlain.join(lang === 'zh' ? '、' : ', ') }) : '');
    patternsSection = { title: L(T.patternsTitle), text, count: hits.length };
  } catch {
    // 格局识别若因异常命盘失败，不影响主报告其余部分。
    patternsSection = undefined;
  }

  // 「怎么读这份报告」统一由 lib/caveats.ts 拼装：展示层用同一份模板重算，
  // 旧报告刷新后也能拿到当前文案。
  const caveats = composeCaveats(lang, { timeStatus: timeMeta.timeStatus, hasDST: timeMeta.hasDST });

  // 04 一句话认识自己：只取命宫主星的本地化标签与天赋，不引入新数据。
  const joinList = (xs: string[]) => xs.join(lang === 'zh' || lang === 'ja' ? '、' : ', ');
  const infosOf = (names: string[]) => names.map((n) => plainOf(n)).filter((x): x is StarPlain => Boolean(x));
  const mingInfos = infosOf(ming ? majorOf(ming) : []);
  const oneLine = mingInfos.length
    ? sub(T.oneLine, {
        labels: joinList(mingInfos.slice(0, 2).map((m) => m[lang].label)),
        talent: mingInfos[0][lang].talent,
      })
    : L(T.oneLineEmpty);

  // 07 专题：事业看官禄、财富看财帛、感情看夫妻，只转述该宫主星，不跨宫拼接。
  const topicDefs = [
    { key: 'career', palace: '官禄' },
    { key: 'wealth', palace: '财帛' },
    { key: 'love', palace: '夫妻' },
  ] as const;
  const topics: TopicSection[] = topicDefs.map((def) => {
    const p = palaces.find((x) => x.name.includes(def.palace));
    const meta = PALACE_META[def.palace]?.[lang];
    const title = meta?.title ?? def.palace;
    const infos = infosOf(p ? majorOf(p) : []);
    if (!infos.length) return { key: def.key, title, text: L(T.topicEmpty) };
    const lead = sub(T.topicLead, { title, labels: joinList(infos.slice(0, 2).map((i) => i[lang].label)) });
    const body = infos.slice(0, 2).map((i) => i[lang].traits).join(' ');
    const question = T[`topicQ${def.key[0].toUpperCase()}${def.key.slice(1)}` as 'topicQCareer'|'topicQWealth'|'topicQLove'][lang];
    return { key: def.key, title, text: `${lead} ${body} ${question}` };
  });

  // 11 优势与挑战：优势取命宫 / 福德 / 官禄主星，挑战取命宫煞星的本地化名称。
  const strengthPalaces = ['命宫', '福德', '官禄']
    .map((k) => palaces.find((x) => x.name.includes(k)))
    .filter((x): x is (typeof palaces)[number] => Boolean(x));
  const strengthInfos: StarPlain[] = [];
  const seenStrength = new Set<string>();
  for (const p of strengthPalaces) {
    for (const n of majorOf(p)) {
      const info = plainOf(n);
      if (info && !seenStrength.has(info[lang].label)) {
        seenStrength.add(info[lang].label);
        strengthInfos.push(info);
      }
    }
  }
  const shaNames = (ming?.stars ?? [])
    .filter((s) => s.type === 'sha')
    .slice(0, 2)
    .map((s) => plainAux(s.name)?.[lang].label ?? s.name);
  const strengthText = [
    strengthInfos.length ? sub(T.strengthLead, { labels: joinList(strengthInfos.slice(0, 3).map((i) => i[lang].label)) }) : '',
    strengthInfos.map((i) => i[lang].talent).join(' '),
    shaNames.length ? sub(T.strengthChallenge, { stars: joinList(shaNames) }) : '',
    L(T.strengthClosing),
  ].filter(Boolean).join(' ');

  return {
    overview,
    personality,
    palaces: palaceSections,
    daXian: daXianSections,
    patterns: patternsSection,
    currentPhase,
    caveats,
    oneLine,
    topics,
    strength: { text: strengthText },
  };
}

// ===========================================================================
// 免费版单宫解读（用户自选一宫）
//
// 作用：付费墙前先给一宫，让用户读到「和自己有关的一段」，再由他自己决定要不要看
// 其余十一宫。转化动力来自信息缺口，不来自恐吓。
//
// 口径：复用付费完整报告里同一套模板（palaceIntro / starLine / palaceClosings），
// 但只输出主星，不含辅星、四化、大限——免费与付费的边界保持不变。
// 输入用 ChartView 的 palaces（免费预览盘本来就只带主星），所以不会泄露付费字段。
// ===========================================================================

/** 可自选的十二宫：排除「身宫」，它是标记而不是独立宫位。 */
export const PALACE_PICK_ORDER = [
  '命宫', '夫妻', '财帛', '官禄', '迁移', '福德',
  '疾厄', '田宅', '父母', '兄弟', '子女', '仆役',
] as const;

/** 候选列表：label 用盘面上的宫名，与 ChartBoard 上的叫法逐字一致。 */
export function palaceChoices(lang: Lang): { key: string; label: string }[] {
  return PALACE_PICK_ORDER.map((key) => ({ key, label: palaceName(key, lang) }));
}

/** 生成单宫白话；宫位不存在或缺省文案时返回 null。 */
export function buildPalaceTeaser(
  palaces: { name: string; stars?: { name: string; type?: string }[] }[],
  key: string,
  lang: Lang,
): { key: string; title: string; text: string } | null {
  const meta = PALACE_META[key]?.[lang];
  if (!meta) return null;
  const palace = palaces.find((p) => p.name.includes(key));
  if (!palace) return null;

  const majors = (palace.stars ?? [])
    .filter((s) => s.type === 'major')
    .map((s) => s.name)
    .filter((n) => Boolean(plainOf(n)));

  if (!majors.length) {
    return { key, title: meta.title, text: T.palaceEmpty[lang] };
  }

  const text =
    T.palaceIntro[lang].replace('{area}', meta.area) +
    `${SLOT.majors[lang].prefix}${starLine(majors, lang)}${SLOT.majors[lang].suffix}` +
    T.palaceClosings[0][lang].replace('{title}', meta.title);

  return { key, title: meta.title, text };
}
