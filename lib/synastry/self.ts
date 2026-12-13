import type { ZiweiChart } from '../ziwei/types';
import { listSeparator, pickCopy, type Copy } from './copy';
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
 * 全部为定性描述，不含分数、不做预测。七语种见 docs/synastry-i18n/source.csv。
 */

const STAR_ATTRACTION: Record<string, Copy> = {
  紫微: {
    zh: "有主见、体面、不太轻易低头",
    en: "self-possessed, dignified, slow to yield",
    es: "con criterio propio, digno, poco propenso a ceder",
    fr: "avec du caractère, digne, peu enclin à céder",
    de: "eigenständig, würdevoll, wenig geneigt nachzugeben",
    ja: "自分の意見があり、品位があり、簡単には折れない",
    ko: "자기 주관이 뚜렷하고 품위 있으며 쉽게 물러서지 않음",
  },
  天机: {
    zh: "反应快、想法多、情绪转得快",
    en: "quick-thinking, full of ideas, mercurial",
    es: "rápido de mente, lleno de ideas, cambiante",
    fr: "vif d'esprit, plein d'idées, changeant",
    de: "schnell denkend, ideenreich, wandelbar",
    ja: "反応が速く、アイデアが多く、気分が変わりやすい",
    ko: "머리가 빠르고 아이디어가 많으며 감정 변화가 빠름",
  },
  太阳: {
    zh: "外向、愿意扛事、把光给别人",
    en: "outgoing, ready to carry the weight, generous with the spotlight",
    es: "extrovertido, dispuesto a cargar con lo difícil, generoso con el protagonismo",
    fr: "extraverti, prêt à porter les choses, généreux avec la lumière",
    de: "extrovertiert, bereit Verantwortung zu tragen, großzügig mit Aufmerksamkeit",
    ja: "外向的で、物事を引き受け、光を相手に譲る",
    ko: "외향적이고 일을 떠맡으며 주목을 상대에게 양보함",
  },
  武曲: {
    zh: "务实、说话直接、重视结果",
    en: "practical, blunt, results-first",
    es: "práctico, directo, orientado a resultados",
    fr: "pragmatique, direct, orienté résultats",
    de: "praktisch, direkt, ergebnisorientiert",
    ja: "現実的で、物言いが率直で、結果を重視する",
    ko: "실용적이고 말이 직설적이며 결과를 중시함",
  },
  天同: {
    zh: "温和、会享受、不爱硬碰",
    en: "gentle, pleasure-loving, conflict-avoidant",
    es: "gentil, amante del placer, evita el choque frontal",
    fr: "doux, épicurien, évite le conflit frontal",
    de: "sanft, genussfreudig, konfliktscheu",
    ja: "穏やかで、楽しみを好み、正面からの衝突を避ける",
    ko: "온화하고 즐거움을 좋아하며 정면 충돌을 피함",
  },
  廉贞: {
    zh: "有魅力、情绪浓度高、忽冷忽热",
    en: "magnetic, emotionally intense, warm then distant",
    es: "magnético, de emoción intensa, cálido y luego distante",
    fr: "magnétique, à l'émotion intense, chaleureux puis distant",
    de: "magnetisch, emotional intensiv, erst warm, dann distanziert",
    ja: "魅力があり、感情の濃度が高く、熱くなったり冷たくなったりする",
    ko: "매력적이고 감정의 농도가 높으며 뜨거웠다가 멀어짐",
  },
  天府: {
    zh: "稳、会打理、给人安全感",
    en: "steady, well-organized, reassuring",
    es: "estable, organizado, que da seguridad",
    fr: "stable, organisé, rassurant",
    de: "beständig, organisiert, Sicherheit gebend",
    ja: "安定していて、段取りがよく、安心感を与える",
    ko: "안정적이고 잘 정돈되어 있으며 안심을 줌",
  },
  太阴: {
    zh: "细腻、敏感、需要被读懂",
    en: "subtle, sensitive, quietly perceptive",
    es: "sutil, sensible, calladamente perceptivo",
    fr: "subtil, sensible, discrètement perceptif",
    de: "feinfühlig, sensibel, still aufmerksam",
    ja: "繊細で感受性が強く、静かに察する",
    ko: "섬세하고 예민하며 조용히 알아차림",
  },
  贪狼: {
    zh: "有趣、社交广、什么都想试",
    en: "fun, socially wide-ranging, curious about everything",
    es: "divertido, de vida social amplia, curioso por todo",
    fr: "amusant, très social, curieux de tout",
    de: "unterhaltsam, sozial weit vernetzt, neugierig auf alles",
    ja: "面白く、交流が広く、何でも試したがる",
    ko: "재미있고 교류가 넓으며 무엇이든 시도하려 함",
  },
  巨门: {
    zh: "表达欲强、爱讨论、嘴上不让人",
    en: "expressive, argumentative, precise to a fault",
    es: "expresivo, discutidor, preciso en exceso",
    fr: "expressif, argumentateur, précis à l'excès",
    de: "ausdrucksstark, diskutierfreudig, übergenau",
    ja: "表現力が高く、議論好きで、正確さにこだわる",
    ko: "표현이 강하고 토론을 좋아하며 지나치게 정확함을 따짐",
  },
  天相: {
    zh: "体贴、守规则、会照顾场面",
    en: "considerate, rule-following, good at smoothing a room",
    es: "considerado, respetuoso de las reglas, bueno suavizando un ambiente",
    fr: "attentionné, respectueux des règles, habile à apaiser une pièce",
    de: "rücksichtsvoll, regelbewusst, gut darin, eine Runde zu glätten",
    ja: "気配りがあり、規則を守り、場を整えるのがうまい",
    ko: "배려심이 있고 규칙을 지키며 분위기를 정돈하는 데 능함",
  },
  天梁: {
    zh: "有原则、像长辈、爱讲道理",
    en: "principled, elder-like, fond of reasoning",
    es: "con principios, con aire de mayor, aficionado a razonar",
    fr: "attaché à ses principes, un air d'aîné, amateur de raisonnement",
    de: "prinzipienfest, wirkt wie ein Älterer, argumentiert gern",
    ja: "原則を重んじ、年長者のような雰囲気で、理屈を語るのを好む",
    ko: "원칙을 중시하고 연장자 같은 분위기이며 이치 따지기를 좋아함",
  },
  七杀: {
    zh: "干脆、有冲劲、说走就走",
    en: "decisive, driven, quick to walk away",
    es: "decidido, con impulso, rápido para marcharse",
    fr: "décidé, déterminé, prompt à partir",
    de: "entschlossen, antriebsstark, schnell weg",
    ja: "決断が速く、勢いがあり、去るのも早い",
    ko: "결단이 빠르고 추진력이 있으며 떠나는 것도 빠름",
  },
  破军: {
    zh: "敢推翻、爱新鲜、不恋旧",
    en: "iconoclastic, novelty-seeking, unsentimental",
    es: "iconoclasta, buscador de lo nuevo, poco nostálgico",
    fr: "iconoclaste, avide de nouveauté, peu nostalgique",
    de: "regelbrechend, neugierig auf Neues, wenig nostalgisch",
    ja: "既成を壊すことを恐れず、新しものを好み、過去に執着しない",
    ko: "기존을 뒤집고 새로움을 좋아하며 과거에 미련이 없음",
  },
};

const INVEST: Record<string, Copy> = {
  禄: {
    zh: "你习惯先给出去：时间、资源、情绪，先投入再看回应。",
    en: "You give first — time, resources, attention — and read the response afterwards.",
    es: "Das primero — tiempo, recursos, atención — y lees la respuesta después.",
    fr: "Vous donnez d'abord — temps, ressources, attention — et lisez la réponse ensuite.",
    de: "Du gibst zuerst – Zeit, Mittel, Aufmerksamkeit – und liest danach die Reaktion.",
    ja: "まず先に差し出します。時間、資源、気持ちを投入してから反応を見ます。",
    ko: "먼저 내어놓습니다. 시간, 자원, 마음을 먼저 주고 나서 반응을 봅니다.",
  },
  权: {
    zh: "你习惯先定方向：把安排做好，再邀请对方进来。",
    en: "You set the direction first, build the plan, then invite the other person in.",
    es: "Primero fijas la dirección: haces el plan y luego invitas al otro a entrar.",
    fr: "Vous fixez d'abord la direction : vous faites le plan, puis invitez l'autre à entrer.",
    de: "Du legst zuerst die Richtung fest: Plan machen, dann den anderen einladen.",
    ja: "まず方向を決めます。段取りを整えてから相手を招き入れます。",
    ko: "먼저 방향을 정합니다. 계획을 세운 뒤 상대를 초대합니다.",
  },
  科: {
    zh: "你习惯先讲清楚：把道理和边界说明白，才觉得安心。",
    en: "You explain first — the reasoning and the boundaries — and only then feel settled.",
    es: "Explicas primero — el razonamiento y los límites — y solo entonces te quedas tranquilo.",
    fr: "Vous expliquez d'abord — le raisonnement et les limites — et ne vous sentez en paix qu'ensuite.",
    de: "Du erklärst zuerst – Begründung und Grenzen – und fühlst dich erst dann sicher.",
    ja: "まず筋道と境界を説明し、それからようやく安心します。",
    ko: "먼저 이유와 경계를 설명하고 나서야 안심합니다.",
  },
  忌: {
    zh: "你习惯先确认：反复核对对方的态度，才敢往下走。",
    en: "You confirm first, checking the other person’s stance repeatedly before moving forward.",
    es: "Confirmas primero: revisas varias veces la actitud del otro antes de avanzar.",
    fr: "Vous confirmez d'abord : vous vérifiez plusieurs fois l'attitude de l'autre avant d'avancer.",
    de: "Du vergewisserst dich zuerst: mehrmals die Haltung des anderen prüfen, bevor du weitergehst.",
    ja: "まず確認します。相手の態度を何度も確かめてから先に進みます。",
    ko: "먼저 확인합니다. 상대의 태도를 여러 번 확인한 뒤에야 나아갑니다.",
  },
  none: {
    zh: "你习惯先观察：不急着表态，等看清对方的节奏再决定投入多少。",
    en: "You observe first, holding back until you can read the other person’s pace.",
    es: "Observas primero: no te precipitas a declararte y esperas a leer el ritmo del otro para decidir cuánto dar.",
    fr: "Vous observez d'abord : vous ne vous déclarez pas vite et attendez de lire le rythme de l'autre pour doser votre engagement.",
    de: "Du beobachtest zuerst: nicht vorschnell Stellung beziehen, erst das Tempo des anderen lesen, dann entscheiden, wie viel du gibst.",
    ja: "まず観察します。すぐには態度を示さず、相手のテンポを見てからどれだけ関わるかを決めます。",
    ko: "먼저 관찰합니다. 쉽게 마음을 드러내지 않고 상대의 속도를 본 뒤 얼마나 다가갈지 정합니다.",
  },
};

const DRAIN: Record<string, Copy> = {
  both: {
    zh: "你的消耗点是「憋着」：压力来时先自己消化，表面没事，账却记着。",
    en: "Your drain point is holding it in: pressure gets absorbed quietly, everything looks fine, and the ledger keeps growing.",
    es: "Tu punto de desgaste es «guardártelo»: la presión se absorbe en silencio, todo parece bien y la cuenta sigue creciendo.",
    fr: "Votre point d'usure, c'est de tout garder : la pression s'absorbe en silence, tout semble aller et le compte continue de monter.",
    de: "Dein Erschöpfungspunkt ist das Stilleinhalten: Druck wird still aufgenommen, alles wirkt in Ordnung, und die Rechnung wächst weiter.",
    ja: "消耗点は「ため込むこと」。圧力は静かに飲み込み、表面上は平気なまま、内側で借りが増えていきます。",
    ko: "소모 지점은 '삼키는 것'입니다. 압박을 조용히 흡수해 겉으로는 괜찮아 보이지만 속으로는 빚이 쌓입니다.",
  },
  sha: {
    zh: "你的消耗点是「被推着走」：对方节奏一快，你容易先配合、后算账。",
    en: "Your drain point is being pushed along: when the other person speeds up, you comply first and settle the account later.",
    es: "Tu punto de desgaste es «ir empujado»: cuando el otro acelera, tiendes a ceder primero y ajustar cuentas después.",
    fr: "Votre point d'usure, c'est d'être poussé : quand l'autre accélère, vous suivez d'abord et réglez les comptes ensuite.",
    de: "Dein Erschöpfungspunkt ist das Mitgezogenwerden: Wird der andere schneller, folgst du zuerst und rechnest später ab.",
    ja: "消耗点は「流されて動くこと」。相手のテンポが上がると、まず合わせてから後で帳尻を合わせがちです。",
    ko: "소모 지점은 '떠밀려 가는 것'입니다. 상대 속도가 빨라지면 먼저 맞춰주고 나중에 셈을 하게 됩니다.",
  },
  ji: {
    zh: "你的消耗点是「反复确认」：一句话没回应，你会自己补很多解释。",
    en: "Your drain point is repeated checking: when a message goes unanswered, you fill the gap with explanations.",
    es: "Tu punto de desgaste es «confirmar una y otra vez»: si una frase no recibe respuesta, la rellenas con muchas explicaciones propias.",
    fr: "Votre point d'usure, c'est de vérifier sans cesse : sans réponse à une phrase, vous la comblez de vos propres explications.",
    de: "Dein Erschöpfungspunkt ist das ständige Nachprüfen: Bleibt eine Antwort aus, füllst du die Lücke mit eigenen Erklärungen.",
    ja: "消耗点は「何度も確かめること」。一言に反応がないと、自分の中で多くの解釈を補ってしまいます。",
    ko: "소모 지점은 '반복해서 확인하는 것'입니다. 한마디에 반응이 없으면 스스로 많은 해석을 채워 넣습니다.",
  },
  none: {
    zh: "你的恢复方式是「独处」：需要一段完全不解释的时间，才能重新有余量。",
    en: "You recharge alone: you need a stretch of time where nothing has to be explained before you have room again.",
    es: "Tu forma de recuperarte es la soledad: necesitas un tramo sin tener que explicar nada para volver a tener margen.",
    fr: "Vous récupérez seul : il vous faut un moment sans rien avoir à expliquer pour retrouver de la marge.",
    de: "Du erholst dich allein: Du brauchst eine Zeit, in der nichts erklärt werden muss, bis wieder Raum da ist.",
    ja: "回復方法は「一人になること」。何も説明しなくてよい時間を確保して、ようやく余力が戻ります。",
    ko: "회복 방식은 '혼자 있는 것'입니다. 아무것도 설명하지 않아도 되는 시간이 있어야 다시 여유가 생깁니다.",
  },
};

const PARTNER_VIEW: Copy = {
    zh: "在对方的命盘里，对伴侣的期待偏向：{traits}。这是期待模板，不是对方本人的样子。",
    en: "In this chart, the expectation of a partner leans toward: {traits}. This is an expectation template, not the other person’s actual character.",
    es: "En esta carta, la expectativa de pareja se inclina hacia: {traits}. Es una plantilla de expectativa, no el carácter real de la otra persona.",
    fr: "Dans cette carte, l'attente vis-à-vis du partenaire penche vers : {traits}. C'est un modèle d'attente, pas le caractère réel de l'autre.",
    de: "In dieser Karte neigt die Partnererwartung zu: {traits}. Das ist eine Erwartungsschablone, nicht der tatsächliche Charakter des anderen.",
    ja: "この命盤では、パートナーへの期待は「{traits}」に傾いています。これは期待の型であり、相手本人の姿ではありません。",
    ko: "이 명반에서 배우자에 대한 기대는 '{traits}' 쪽으로 기울어 있습니다. 이것은 기대의 틀이며 상대 본인의 모습은 아닙니다.",
  };

const ATTRACTION: Copy = {
    zh: "你容易被「{traits}」的人吸引。这来自你的夫妻宫，而不是对方做了什么。",
    en: "You are drawn to people who are {traits}. That comes from your Spouse Palace, not from anything the other person does.",
    es: "Te atrae un perfil concreto: {traits}. Esto viene de tu Palacio del Cónyuge, no de nada que haga la otra persona.",
    fr: "Un profil précis vous attire : {traits}. Cela vient de votre Palais du Conjoint, pas de ce que l'autre fait.",
    de: "Dich zieht ein bestimmtes Profil an: {traits}. Das kommt von deinem Partnerpalast, nicht davon, was der andere tut.",
    ja: "あなたは「{traits}」タイプに惹かれます。これはあなたの夫婦宮から来るもので、相手の行動によるものではありません。",
    ko: "'{traits}' 유형에게 끌립니다. 이것은 당신의 배우자궁에서 비롯된 것이며 상대의 행동 때문이 아닙니다.",
  };

const ATTRACT_FALLBACK: Copy = {
    zh: "没有单一固定类型，随相处方式变化",
    en: "no single fixed type — it shifts with how the relationship develops",
    es: "ningún tipo fijo: cambia según cómo se desarrolla la relación",
    fr: "aucun type fixe : cela varie selon l'évolution de la relation",
    de: "kein fester Typ – es verschiebt sich mit der Entwicklung der Beziehung",
    ja: "単一の固定タイプはなく、関係の進み方で変わります",
    ko: "고정된 유형은 없고 관계가 진행되는 방식에 따라 달라짐",
  };

export interface SelfPattern {
  attraction: string;
  invest: string;
  drain: string;
  partnerView: string;
}

export function buildSelfPattern(chart: ZiweiChart, lang: string): SelfPattern {
  const spouse = spousePalace(chart);
  const ming = mingPalace(chart);
  const fortune = fortunePalace(chart);

  const spouseStars = effectiveMajorStars(spouse);
  const traits = spouseStars.map((s) => STAR_ATTRACTION[s]).filter(Boolean);
  const traitText = traits.length
    ? traits.map((t) => pickCopy(t, lang)).join(listSeparator(lang))
    : pickCopy(ATTRACT_FALLBACK, lang);

  const hua =
    (['禄', '权', '科', '忌'] as const).find((h) => hasTransform(ming, h)) ?? 'none';

  const sha = hasSha(fortune);
  const ji = hasTransform(fortune, '忌');
  const drainKey = sha && ji ? 'both' : sha ? 'sha' : ji ? 'ji' : 'none';

  return {
    attraction: pickCopy(ATTRACTION, lang).replace('{traits}', traitText),
    invest: pickCopy(INVEST[hua], lang),
    drain: pickCopy(DRAIN[drainKey], lang),
    partnerView: pickCopy(PARTNER_VIEW, lang).replace('{traits}', traitText),
  };
}
