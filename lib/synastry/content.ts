import type { BandKey, DimensionKey, SynastryScores } from './scoring';
import { pickCopy, type Copy } from './copy';

/**
 * 合盘文案层：按规则层产出的事实代码取措辞。
 * 只描述互动结构与可执行建议，不做关系判决，不出现“注定/必然”类断言。
 * 七种语言与英文源表逐条对应：docs/synastry-i18n/source.csv。
 */

const BAND: Record<BandKey, Copy> = {
  excellent: {
    zh: "你们的盘面结构高度互补，多数分歧来自表达方式，而不是在意程度。",
    en: "Your charts align closely. Most disagreements come from how you express things, not how much you care.",
    es: "Sus cartas encajan mucho. La mayoría de los desacuerdos vienen de cómo expresan las cosas, no de cuánto les importa.",
    fr: "Vos cartes s'accordent fortement. La plupart des désaccords viennent de la façon de dire les choses, pas de l'attachement.",
    de: "Eure Karten passen gut zusammen. Die meisten Meinungsverschiedenheiten entstehen daraus, wie ihr etwas sagt, nicht daraus, wie viel euch aneinander liegt.",
    ja: "二人の命盤はよく補い合っています。意見の食い違いの多くは、どれだけ相手を思っているかではなく、伝え方から来ています。",
    ko: "두 사람의 명반은 서로 잘 맞습니다. 의견 차이는 상대를 얼마나 아끼는지가 아니라 표현 방식에서 생깁니다.",
  },
  good: {
    zh: "整体节奏契合，差异集中在少数具体情境，提前约定处理方式会省掉很多消耗。",
    en: "Your overall rhythm fits. The friction sits in a few specific situations, and agreeing on how to handle them early saves a lot of energy.",
    es: "El ritmo general encaja. La fricción se concentra en unas pocas situaciones concretas; acordar cómo tratarlas desde el principio ahorra mucho desgaste.",
    fr: "Le rythme d'ensemble s'accorde. Les frictions se concentrent sur quelques situations précises ; convenir tôt de la façon de les traiter évite beaucoup d'usure.",
    de: "Der Grundrhythmus passt. Die Reibung liegt in wenigen konkreten Situationen; früh abzusprechen, wie ihr damit umgeht, spart viel Kraft.",
    ja: "全体のリズムは合っています。摩擦はいくつかの具体的な場面に集中しており、先に扱い方を決めておけば消耗をかなり減らせます。",
    ko: "전체적인 리듬은 맞습니다. 마찰은 몇 가지 구체적인 상황에 집중되어 있고, 처리 방식을 미리 정해두면 소모를 크게 줄일 수 있습니다.",
  },
  workable: {
    zh: "你们的结构差异明显，但也因此能补上对方缺的那一块，前提是把分歧讲清楚。",
    en: "Your structures differ noticeably, which also means each of you covers what the other lacks — as long as the differences get named.",
    es: "Sus estructuras difieren bastante, y por eso mismo cada uno cubre lo que al otro le falta, siempre que las diferencias se nombren.",
    fr: "Vos structures diffèrent nettement, ce qui fait que chacun comble ce qui manque à l'autre, à condition de nommer les différences.",
    de: "Eure Strukturen unterscheiden sich deutlich – und genau deshalb ergänzt jeder, was dem anderen fehlt, sofern die Unterschiede benannt werden.",
    ja: "二人の構造の違いははっきりしていますが、そのぶん互いに足りない部分を補えます。違いを言葉にすることが前提です。",
    ko: "두 사람의 구조 차이는 뚜렷하지만, 그만큼 서로에게 없는 부분을 채워줄 수 있습니다. 차이를 말로 꺼내는 것이 전제입니다.",
  },
  challenging: {
    zh: "你们的节奏差得比较开，同一件事的默认做法往往不同，需要把规则说在前面。",
    en: "Your rhythms run at different speeds, and your default way of handling the same thing often differs. Set the rules in advance.",
    es: "Sus ritmos van a velocidades distintas y la forma habitual de resolver lo mismo suele diferir. Conviene fijar las reglas de antemano.",
    fr: "Vos rythmes sont assez différents et votre façon spontanée de traiter la même chose diverge souvent. Fixez les règles à l'avance.",
    de: "Eure Rhythmen laufen unterschiedlich schnell, und die übliche Art, dasselbe zu behandeln, weicht oft ab. Legt die Regeln vorher fest.",
    ja: "二人のテンポはかなり違い、同じことへの標準的な対応もよく食い違います。ルールは先に決めておくのが有効です。",
    ko: "두 사람의 속도 차이가 크고, 같은 일에 대한 기본 대응도 자주 다릅니다. 규칙은 미리 정해두는 편이 좋습니다.",
  },
  tense: {
    zh: "盘面显示两人都偏向坚持自己的方式，摩擦点集中在决策与节奏，需要外部机制而不是靠忍。",
    en: "Both charts lean toward holding their own approach. The friction sits in decisions and pace, and it needs a mechanism rather than endurance.",
    es: "Ambas cartas tienden a sostener su propio enfoque. La fricción se concentra en las decisiones y el ritmo, y necesita un mecanismo externo, no aguante.",
    fr: "Les deux cartes tendent à tenir leur propre approche. La friction se concentre sur les décisions et le rythme : il faut un mécanisme, pas de l'endurance.",
    de: "Beide Karten neigen dazu, am eigenen Vorgehen festzuhalten. Die Reibung liegt bei Entscheidungen und Tempo und braucht eine Regel, keine Geduld.",
    ja: "どちらの命盤も自分のやり方を貫く傾向があります。摩擦は意思決定とテンポに集中しており、我慢ではなく仕組みが必要です。",
    ko: "두 명반 모두 자기 방식을 고수하는 경향이 있습니다. 마찰은 결정과 속도에 집중되어 있고, 참는 대신 장치가 필요합니다.",
  },
};

const BAND_LABEL: Record<BandKey, Copy> = {
  excellent: {
    zh: "结构互补",
    en: "Structurally complementary",
    es: "Estructuras complementarias",
    fr: "Structures complémentaires",
    de: "Strukturell ergänzend",
    ja: "構造が補い合う",
    ko: "구조가 서로 보완됨",
  },
  good: {
    zh: "整体顺畅",
    en: "Generally smooth",
    es: "En general fluido",
    fr: "Globalement fluide",
    de: "Insgesamt stimmig",
    ja: "全体として滑らか",
    ko: "전반적으로 순조로움",
  },
  workable: {
    zh: "需要磨合",
    en: "Needs calibration",
    es: "Requiere ajuste",
    fr: "À ajuster",
    de: "Braucht Abstimmung",
    ja: "調整が必要",
    ko: "조율이 필요함",
  },
  challenging: {
    zh: "差异较大",
    en: "Noticeably different",
    es: "Bastante diferentes",
    fr: "Nettement différents",
    de: "Deutlich verschieden",
    ja: "違いが大きい",
    ko: "차이가 큼",
  },
  tense: {
    zh: "结构张力强",
    en: "Structurally tense",
    es: "Estructura tensa",
    fr: "Structure tendue",
    de: "Strukturell angespannt",
    ja: "構造的な緊張が強い",
    ko: "구조적 긴장이 강함",
  },
};

const DIM_HEADING: Record<DimensionKey, Copy> = {
  D1: {
    zh: "性格主轴",
    en: "Core temperament",
    es: "Temperamento central",
    fr: "Tempérament central",
    de: "Kerntemperament",
    ja: "性格の軸",
    ko: "성격의 축",
  },
  D2: {
    zh: "彼此的期待",
    en: "What you expect from each other",
    es: "Lo que esperan del otro",
    fr: "Ce que vous attendez l'un de l'autre",
    de: "Was ihr voneinander erwartet",
    ja: "互いに求めるもの",
    ko: "서로에게 기대하는 것",
  },
  D3: {
    zh: "情绪节奏",
    en: "Emotional rhythm",
    es: "Ritmo emocional",
    fr: "Rythme émotionnel",
    de: "Emotionaler Rhythmus",
    ja: "感情のリズム",
    ko: "감정의 리듬",
  },
  D4: {
    zh: "相处底色",
    en: "Baseline chemistry",
    es: "Base de la convivencia",
    fr: "Base de la relation",
    de: "Grundlage des Miteinanders",
    ja: "関係の土台",
    ko: "관계의 바탕",
  },
  D5: {
    zh: "付出与消耗",
    en: "Give and drain",
    es: "Dar y desgastarse",
    fr: "Donner et s'épuiser",
    de: "Geben und Verausgaben",
    ja: "与えることと消耗",
    ko: "주는 것과 소모",
  },
};

type DimCopyTable = Record<DimensionKey, Record<string, Copy>>;

const DIM_BODY: DimCopyTable = {
  D1: {
    identical: {
    zh: "两人的命宫主星结构接近，看事情的角度相似，沟通成本低；代价是容易同时忽略同一类风险。",
    en: "Your Life Palaces share a similar structure, so you read situations the same way and communication is cheap. The trade-off: you tend to miss the same risks together.",
    es: "Sus Palacios de la Vida tienen una estructura parecida: leen las situaciones igual y comunicarse les cuesta poco. El precio: tienden a pasar por alto los mismos riesgos a la vez.",
    fr: "Vos Palais de la Vie se ressemblent : vous lisez les situations de la même façon et communiquer vous coûte peu. Le revers : vous négligez souvent les mêmes risques en même temps.",
    de: "Eure Lebenspaläste sind ähnlich aufgebaut: Ihr lest Situationen gleich und verständigt euch mühelos. Der Preis: Ihr überseht dieselben Risiken gleichzeitig.",
    ja: "二人の命宮は構造が近く、物事の捉え方が似ているため意思疎通の負担が小さい。代わりに、同じ種類のリスクを同時に見落としやすい。",
    ko: "두 사람의 명궁 구조가 비슷해 상황을 같은 방식으로 읽고 소통 비용이 적습니다. 대신 같은 위험을 동시에 놓치기 쉽습니다.",
  },
    shared: {
    zh: "两人的命宫有共同主星，能快速理解对方的动机；差异在次要性格上，通常不影响大方向。",
    en: "A shared main star means you grasp each other’s motives quickly. Differences sit in secondary traits and rarely affect the big picture.",
    es: "Compartir una estrella principal hace que entiendan rápido los motivos del otro. Las diferencias están en rasgos secundarios y rara vez afectan lo importante.",
    fr: "Une étoile principale commune fait que vous saisissez vite les motivations de l'autre. Les différences portent sur des traits secondaires et touchent rarement l'essentiel.",
    de: "Ein gemeinsamer Hauptstern lässt euch die Motive des anderen schnell erfassen. Unterschiede liegen in Nebeneigenschaften und selten im Großen.",
    ja: "命宮に共通の主星があるため、相手の動機をすぐ理解できます。違いは副次的な性格にあり、大きな方向性にはあまり影響しません。",
    ko: "명궁에 공통 주성이 있어 상대의 동기를 빠르게 이해합니다. 차이는 부차적인 성향에 있고 큰 방향에는 거의 영향을 주지 않습니다.",
  },
    group: {
    zh: "两人命宫属于同一结构组，处理事情的路数接近，容易形成默契，也容易一起钻牛角尖。",
    en: "Your Life Palaces fall in the same structural group: similar approach, easy rapport, and a shared tendency to overthink the same things.",
    es: "Sus Palacios de la Vida pertenecen al mismo grupo estructural: enfoque parecido, complicidad fácil y la misma tendencia a darle vueltas a lo mismo.",
    fr: "Vos Palais de la Vie appartiennent au même groupe structurel : approche similaire, complicité facile, et la même tendance à trop y penser.",
    de: "Eure Lebenspaläste gehören zur selben Strukturgruppe: ähnliches Vorgehen, leichtes Einvernehmen – und dieselbe Neigung, an denselben Dingen zu grübeln.",
    ja: "二人の命宮は同じ構造グループに属し、進め方が近く息も合いやすい。反面、同じところで二人そろって考え込む傾向があります。",
    ko: "두 사람의 명궁은 같은 구조 그룹에 속해 방식이 비슷하고 호흡이 잘 맞습니다. 반대로 같은 지점에서 함께 깊이 파고들기 쉽습니다.",
  },
    borrowed: {
    zh: "一方命宫为空宫、借对宫主星，性格呈现会随环境变化，另一方需要给对方留出切换状态的空间。",
    en: "One Life Palace is empty and borrows from the opposite palace, so that person’s style shifts with context. The other needs to leave room for those switches.",
    es: "Uno de los Palacios de la Vida está vacío y toma prestada la estrella opuesta, así que su estilo cambia según el entorno. El otro necesita dejar espacio para esos cambios.",
    fr: "L'un des Palais de la Vie est vide et emprunte l'étoile opposée : son style varie selon le contexte. L'autre doit laisser de la place à ces changements.",
    de: "Ein Lebenspalast ist leer und leiht sich den Stern gegenüber, sodass sich der Stil je nach Umfeld verschiebt. Der andere sollte Raum für diese Wechsel lassen.",
    ja: "一方の命宮が空宮で対宮の主星を借りているため、その人の在り方は環境で変わります。もう一方は切り替わる余地を残す必要があります。",
    ko: "한쪽 명궁이 공궁으로 반대 궁의 주성을 빌려 쓰기 때문에 그 사람의 모습은 환경에 따라 달라집니다. 다른 쪽은 전환할 여지를 남겨야 합니다.",
  },
    different: {
    zh: "两人的性格主轴不同，好处是互补，代价是同一件事的默认反应经常相反，需要翻译彼此的意思。",
    en: "Your core temperaments differ. That is complementary, but your default reactions to the same event are often opposite, so translation is required.",
    es: "Sus temperamentos centrales son distintos. Eso es complementario, pero sus reacciones espontáneas ante lo mismo suelen ser opuestas, así que hace falta traducirse.",
    fr: "Vos tempéraments centraux diffèrent. C'est complémentaire, mais vos réactions spontanées à la même situation sont souvent opposées : il faut se traduire l'un l'autre.",
    de: "Eure Kerntemperamente unterscheiden sich. Das ist ergänzend, doch eure spontanen Reaktionen auf dasselbe sind oft gegensätzlich – ihr müsst übersetzen.",
    ja: "二人の性格の軸は異なります。それは補い合いになりますが、同じ出来事への反射的な反応はしばしば正反対なので、互いの意味を翻訳する必要があります。",
    ko: "두 사람의 성격 축이 다릅니다. 그것은 서로를 보완하지만, 같은 일에 대한 즉각적인 반응이 종종 반대라서 서로의 의미를 번역해야 합니다.",
  },
    doubleStrong: {
    zh: "两人都偏向主动、快速、要结果，配合起来推进力强，冲突时也容易同时加速。",
    en: "Both charts lean active, fast and results-first. Together you move quickly, and in conflict you both accelerate at once.",
    es: "Ambas cartas tienden a lo activo, rápido y orientado a resultados. Juntos avanzan mucho, y en conflicto aceleran los dos a la vez.",
    fr: "Les deux cartes penchent vers l'action, la rapidité et le résultat. Ensemble vous avancez vite, et en conflit vous accélérez tous les deux en même temps.",
    de: "Beide Karten neigen zu aktiv, schnell und ergebnisorientiert. Gemeinsam kommt ihr schnell voran – und im Konflikt beschleunigen beide zugleich.",
    ja: "どちらの命盤も能動的・快速・結果重視に傾いています。一緒なら推進力は強い一方、衝突時には二人同時に加速しやすい。",
    ko: "두 명반 모두 주도적이고 빠르며 결과를 중시하는 경향이 있습니다. 함께하면 추진력이 강하지만, 갈등 시 둘 다 동시에 속도를 높입니다.",
  },
    unknown: {
    zh: "有一方命宫信息不完整，这一维仅供参考。",
    en: "One Life Palace lacks complete information, so treat this dimension as indicative only.",
    es: "A un Palacio de la Vida le falta información completa, así que esta dimensión es solo orientativa.",
    fr: "Un Palais de la Vie manque d'informations complètes : cette dimension n'est qu'indicative.",
    de: "Bei einem Lebenspalast fehlen vollständige Angaben; diese Dimension ist nur ein Hinweis.",
    ja: "一方の命宮の情報が不完全なため、この項目は参考程度にとどめてください。",
    ko: "한쪽 명궁 정보가 완전하지 않아 이 항목은 참고용입니다.",
  },
  },
  D2: {
    mutual: {
    zh: "双方夫妻宫的主星正好落在对方命宫的结构里，彼此对“伴侣”的想象与对方的实际样子对得上。",
    en: "Each person’s Spouse Palace lands in the other’s Life Palace structure, so what you picture in a partner matches who the other actually is.",
    es: "El Palacio del Cónyuge de cada uno cae en la estructura del Palacio de la Vida del otro: lo que imaginas en pareja coincide con quien la otra persona es.",
    fr: "Le Palais du Conjoint de chacun tombe dans la structure du Palais de la Vie de l'autre : l'image que vous avez du partenaire correspond à ce que l'autre est.",
    de: "Der Partnerpalast des einen fällt in die Struktur des Lebenspalasts des anderen: Was du dir unter einem Partner vorstellst, passt zu dem, wie der andere wirklich ist.",
    ja: "互いの夫婦宮の主星が相手の命宮の構造に重なっており、パートナーへの想像と相手の実際の姿が噛み合っています。",
    ko: "서로의 배우자궁 주성이 상대의 명궁 구조에 놓여 있어, 배우자에 대한 상상과 상대의 실제 모습이 맞아떨어집니다.",
  },
    oneWay: {
    zh: "一方对伴侣的期待，正好落在另一方的性格主轴上；反向没有那么直接，容易出现“一个人更懂另一个人”。",
    en: "One person’s expectation of a partner lands right on the other’s core temperament; the reverse is less direct, so understanding can feel one-sided.",
    es: "La expectativa de una persona cae justo sobre el temperamento central de la otra; la inversa es menos directa, así que la comprensión puede sentirse unilateral.",
    fr: "L'attente d'une personne tombe pile sur le tempérament central de l'autre ; l'inverse est moins direct, la compréhension peut donc sembler à sens unique.",
    de: "Die Erwartung des einen trifft genau das Kerntemperament des anderen; umgekehrt ist es weniger direkt, sodass Verstehen einseitig wirken kann.",
    ja: "一方の期待がちょうど相手の性格の軸に重なっています。逆向きはそこまで直接的でないため、理解が一方通行に感じられることがあります。",
    ko: "한 사람의 기대가 상대의 성격 축에 정확히 놓여 있습니다. 반대 방향은 덜 직접적이어서 이해가 한쪽으로 치우쳐 느껴질 수 있습니다.",
  },
    bothSha: {
    zh: "双方夫妻宫都带张力星，关系里容易反复拉扯；把冲突当议题处理，而不是当感情失败的证据。",
    en: "Both Spouse Palaces carry tension stars, so the relationship pulls back and forth. Treat conflict as an agenda item, not as proof the relationship is failing.",
    es: "Ambos Palacios del Cónyuge llevan estrellas de tensión, así que la relación se estira y se afloja. Traten el conflicto como un tema de agenda, no como prueba de que la relación falla.",
    fr: "Les deux Palais du Conjoint portent des étoiles de tension : la relation tire dans les deux sens. Traitez le conflit comme un point à l'ordre du jour, pas comme la preuve d'un échec.",
    de: "Beide Partnerpaläste tragen Spannungssterne, die Beziehung zieht hin und her. Behandelt Konflikte als Tagesordnungspunkt, nicht als Beweis, dass die Beziehung scheitert.",
    ja: "双方の夫婦宮に緊張の星があり、関係は引っ張り合いになりやすい。衝突は「関係の失敗の証拠」ではなく「議題」として扱ってください。",
    ko: "양쪽 배우자궁에 긴장의 별이 있어 관계가 밀고 당기기 쉽습니다. 갈등을 관계 실패의 증거가 아니라 안건으로 다루세요.",
  },
    oneSha: {
    zh: "一方夫妻宫带张力星，那一方在亲密关系里更敏感；另一方需要更明确地表达稳定信号。",
    en: "One Spouse Palace carries tension stars, so that person is more sensitive in intimacy. The other needs to signal stability more explicitly.",
    es: "Uno de los Palacios del Cónyuge lleva estrellas de tensión: esa persona es más sensible en la intimidad. La otra necesita señalar estabilidad con más claridad.",
    fr: "Un Palais du Conjoint porte des étoiles de tension : cette personne est plus sensible dans l'intimité. L'autre doit signaler la stabilité plus clairement.",
    de: "Ein Partnerpalast trägt Spannungssterne; diese Person ist in der Nähe empfindlicher. Der andere sollte Stabilität deutlicher zeigen.",
    ja: "一方の夫婦宮に緊張の星があり、その人は親密さの中でより敏感になります。もう一方は安定していることをより明確に示す必要があります。",
    ko: "한쪽 배우자궁에 긴장의 별이 있어 그 사람은 친밀함 속에서 더 예민합니다. 다른 쪽은 안정감을 더 분명히 보여줘야 합니다.",
  },
    plain: {
    zh: "双方的伴侣期待没有强对应，也没有明显张力，关系更多靠后天磨合而不是初始吸引。",
    en: "There is neither a strong match nor obvious tension in your partner expectations — the bond is built through time rather than initial pull.",
    es: "No hay ni gran coincidencia ni tensión evidente en las expectativas: el vínculo se construye con el tiempo más que por atracción inicial.",
    fr: "Ni forte correspondance ni tension évidente dans les attentes : le lien se construit avec le temps plutôt que par attirance initiale.",
    de: "Weder starke Übereinstimmung noch offensichtliche Spannung bei den Erwartungen – die Bindung entsteht über die Zeit statt durch anfängliche Anziehung.",
    ja: "互いの期待に強い一致も目立つ緊張もなく、関係は最初の惹かれ合いよりも、時間をかけたすり合わせで築かれます。",
    ko: "서로의 기대에 강한 일치도 뚜렷한 긴장도 없어, 관계는 첫 끌림보다 시간을 두고 맞춰가는 방식으로 만들어집니다.",
  },
    unknown: {
    zh: "有一方宫位信息不完整，这一维仅供参考。",
    en: "One chart is incomplete here, so treat this dimension as indicative only.",
    es: "A una de las cartas le falta información aquí, así que esta dimensión es solo orientativa.",
    fr: "Une des cartes est incomplète ici : cette dimension n'est qu'indicative.",
    de: "Bei einer Karte fehlen hier Angaben; diese Dimension ist nur ein Hinweis.",
    ja: "一方の宮位情報が不完全なため、この項目は参考程度にとどめてください。",
    ko: "한쪽 궁위 정보가 완전하지 않아 이 항목은 참고용입니다.",
  },
  },
  D3: {
    aligned: {
    zh: "两人的福德宫结构接近，放松方式和精神需求同频，独处与相处的时间容易协调。",
    en: "Your Fortune Palaces are similar: you relax in comparable ways and need the same kind of downtime, so balancing alone time and together time is easier.",
    es: "Sus Palacios de la Fortuna se parecen: se relajan de forma comparable y necesitan el mismo tipo de pausa, así que equilibrar tiempo a solas y en pareja resulta más fácil.",
    fr: "Vos Palais de la Fortune se ressemblent : vous vous détendez de façon comparable et avez besoin du même type de pause, ce qui facilite l'équilibre entre temps seul et temps à deux.",
    de: "Eure Glückspaläste sind ähnlich: Ihr entspannt auf vergleichbare Weise und braucht dieselbe Art Auszeit, sodass sich Zeit allein und zu zweit leichter ausbalancieren lässt.",
    ja: "二人の福徳宮は構造が近く、リラックス方法と必要な休息の質が同じなので、一人の時間と二人の時間を調整しやすい。",
    ko: "두 사람의 복덕궁 구조가 비슷해 쉬는 방식과 필요한 휴식의 성질이 같아, 혼자 있는 시간과 함께하는 시간을 맞추기 쉽습니다.",
  },
    alignedJi: {
    zh: "福德宫结构接近，但一方有明显的情绪消耗点；提前说清“什么会让你累”，比事后解释有效。",
    en: "The structures align, but one side has a clear emotional drain point. Naming what tires you out before it happens beats explaining afterwards.",
    es: "Las estructuras encajan, pero un lado tiene un punto claro de desgaste emocional. Nombrar qué te cansa antes de que ocurra funciona mejor que explicarlo después.",
    fr: "Les structures s'accordent, mais un côté a un point de fatigue émotionnelle net. Dire ce qui vous épuise avant que cela n'arrive marche mieux que l'expliquer après.",
    de: "Die Strukturen passen, doch eine Seite hat einen klaren Punkt emotionaler Erschöpfung. Vorher zu benennen, was müde macht, wirkt besser als die Erklärung danach.",
    ja: "構造は近いものの、一方に明確な感情の消耗点があります。「何に疲れるか」を前もって言葉にしておくほうが、後からの説明より有効です。",
    ko: "구조는 비슷하지만 한쪽에 뚜렷한 감정 소모 지점이 있습니다. 무엇이 지치게 하는지를 미리 말해두는 편이 나중에 설명하는 것보다 효과적입니다.",
  },
    parallel: {
    zh: "两人的放松方式不同但互不干扰，只要不强行要求对方用同一种方式恢复，就不会成为问题。",
    en: "You recharge differently but without conflict — as long as neither insists the other recover the same way.",
    es: "Se recargan de forma distinta pero sin conflicto, siempre que ninguno exija al otro recuperarse igual.",
    fr: "Vous rechargez différemment mais sans conflit, tant que personne n'impose à l'autre la même façon de récupérer.",
    de: "Ihr tankt unterschiedlich auf, ohne Konflikt – solange keiner verlangt, dass der andere sich gleich erholt.",
    ja: "二人の回復方法は違いますが互いに干渉しません。相手にも同じ回復方法を求めなければ問題になりません。",
    ko: "두 사람의 회복 방식은 다르지만 서로 방해하지 않습니다. 상대에게 같은 방식으로 회복하라고 요구하지 않으면 문제되지 않습니다.",
  },
    oneTense: {
    zh: "一方的情绪底盘偏紧，需要更长的缓冲时间；另一方如果把这种慢解读为冷淡，容易产生误会。",
    en: "One side runs a tighter emotional baseline and needs a longer buffer. If the other reads that pace as coldness, misunderstandings follow.",
    es: "Un lado tiene una base emocional más tensa y necesita más margen. Si el otro lee esa lentitud como frialdad, aparecen malentendidos.",
    fr: "Un côté a une base émotionnelle plus tendue et a besoin de plus de marge. Si l'autre lit cette lenteur comme de la froideur, les malentendus arrivent.",
    de: "Eine Seite hat eine angespanntere emotionale Basis und braucht mehr Puffer. Liest der andere dieses Tempo als Kälte, entstehen Missverständnisse.",
    ja: "一方の感情の土台はやや張り詰めており、より長い緩衝時間を必要とします。もう一方がその遅さを冷たさと受け取ると誤解が生じます。",
    ko: "한쪽의 감정 기저가 다소 긴장되어 있어 더 긴 완충 시간이 필요합니다. 다른 쪽이 그 느림을 냉담함으로 읽으면 오해가 생깁니다.",
  },
    bothTense: {
    zh: "两人都容易把压力往里收，表面平静但积压明显；需要固定一个“把话说出来”的机制。",
    en: "Both of you tend to absorb pressure quietly, so things look calm while tension accumulates. You need a fixed routine for saying things out loud.",
    es: "Ambos tienden a guardarse la presión: todo parece tranquilo mientras la tensión se acumula. Necesitan una rutina fija para decir las cosas en voz alta.",
    fr: "Vous avez tous deux tendance à garder la pression : tout paraît calme pendant que la tension s'accumule. Il vous faut un rituel fixe pour dire les choses.",
    de: "Ihr beide neigt dazu, Druck still aufzunehmen: Alles wirkt ruhig, während sich Spannung staut. Ihr braucht einen festen Anlass, um Dinge auszusprechen.",
    ja: "二人とも圧力を内側にため込みやすく、表面上は穏やかなまま緊張が積み上がります。「口に出す」ための定期的な機会が必要です。",
    ko: "두 사람 모두 압박을 안으로 삼키는 편이라 겉은 평온한데 긴장이 쌓입니다. 말로 꺼내는 고정된 장치가 필요합니다.",
  },
    unknown: {
    zh: "有一方福德宫信息不完整，这一维仅供参考。",
    en: "One Fortune Palace is incomplete, so treat this dimension as indicative only.",
    es: "A un Palacio de la Fortuna le falta información completa, así que esta dimensión es solo orientativa.",
    fr: "Un Palais de la Fortune manque d'informations complètes : cette dimension n'est qu'indicative.",
    de: "Bei einem Glückspalast fehlen vollständige Angaben; diese Dimension ist nur ein Hinweis.",
    ja: "一方の福徳宮の情報が不完全なため、この項目は参考程度にとどめてください。",
    ko: "한쪽 복덕궁 정보가 완전하지 않아 이 항목은 참고용입니다.",
  },
  },
  D4: {
    he: {
    zh: "两人命宫地支六合，相处底色顺畅，日常小事上容易达成一致。",
    en: "Your Life Palaces form a six-harmony pair: day-to-day life flows, and small decisions are easy to agree on.",
    es: "Sus Palacios de la Vida forman un par de seis armónicos: el día a día fluye y las pequeñas decisiones se acuerdan con facilidad.",
    fr: "Vos Palais de la Vie forment une paire en six harmonies : le quotidien coule et les petites décisions se prennent facilement.",
    de: "Eure Lebenspaläste bilden eine Sechser-Harmonie: Der Alltag läuft, kleine Entscheidungen sind leicht abzustimmen.",
    ja: "二人の命宮の地支は六合で、日常の基調が滑らかで、細かなことで合意しやすい。",
    ko: "두 사람의 명궁 지지가 육합으로, 일상의 바탕이 매끄럽고 작은 일에서 합의하기 쉽습니다.",
  },
    sanhe: {
    zh: "两人命宫地支三合，节奏天然合拍，适合一起做长期的事。",
    en: "Your Life Palaces form a three-harmony group: the pace matches naturally, which suits long-term projects together.",
    es: "Sus Palacios de la Vida forman un grupo de tres armónicos: el ritmo encaja de forma natural, lo que favorece proyectos largos en común.",
    fr: "Vos Palais de la Vie forment un groupe de trois harmonies : le rythme s'accorde naturellement, ce qui convient aux projets longs.",
    de: "Eure Lebenspaläste bilden eine Dreier-Harmonie: Das Tempo passt von selbst, was für langfristige gemeinsame Vorhaben spricht.",
    ja: "二人の命宮の地支は三合で、テンポが自然に合い、長期的な取り組みに向いています。",
    ko: "두 사람의 명궁 지지가 삼합으로, 속도가 자연스럽게 맞아 장기적인 일을 함께하기에 적합합니다.",
  },
    same: {
    zh: "两人命宫落在同一地支，行为模式相似，理解快，但也容易同时卡在同一个点。",
    en: "Your Life Palaces share the same branch: similar behaviour, quick understanding, and the same blind spot.",
    es: "Sus Palacios de la Vida comparten la misma rama: comportamiento parecido, comprensión rápida y el mismo punto ciego.",
    fr: "Vos Palais de la Vie partagent la même branche : comportement similaire, compréhension rapide et le même angle mort.",
    de: "Eure Lebenspaläste liegen auf derselben Erdzweig: ähnliches Verhalten, schnelles Verstehen – und derselbe blinde Fleck.",
    ja: "二人の命宮は同じ地支にあり、行動パターンが似て理解は早いものの、同じところで一緒に止まりやすい。",
    ko: "두 사람의 명궁이 같은 지지에 있어 행동 방식이 비슷하고 이해가 빠르지만, 같은 지점에서 함께 막히기 쉽습니다.",
  },
    none: {
    zh: "两人命宫地支无明显关系，相处靠具体互动建立，不受先天底色左右。",
    en: "There is no marked branch relationship, so the bond is built through actual interaction rather than baseline chemistry.",
    es: "No hay una relación marcada entre las ramas: el vínculo se construye con la interacción real, no por una base innata.",
    fr: "Aucune relation marquée entre les branches : le lien se construit par l'interaction réelle, non par une base innée.",
    de: "Es gibt keine ausgeprägte Beziehung der Erdzweige: Die Bindung entsteht durch tatsächliche Interaktion, nicht durch eine angeborene Basis.",
    ja: "二人の命宮の地支に目立った関係はなく、関係は具体的な関わりの中で築かれ、先天的な基盤には左右されません。",
    ko: "두 사람의 명궁 지지에 뚜렷한 관계가 없어, 관계는 구체적인 상호작용으로 만들어지며 선천적 바탕에 좌우되지 않습니다.",
  },
    chong: {
    zh: "两人命宫地支相冲，节奏相反，容易互相触发；把“谁先退一步”变成规则，比临场较量有效。",
    en: "Your Life Palaces oppose each other: opposite rhythms that trigger each other easily. Turn “who steps back first” into a rule instead of a contest.",
    es: "Sus Palacios de la Vida se oponen: ritmos contrarios que se activan con facilidad. Conviertan «quién da el primer paso atrás» en una regla, no en una competencia.",
    fr: "Vos Palais de la Vie s'opposent : des rythmes contraires qui se déclenchent facilement. Faites de « qui recule en premier » une règle, pas une compétition.",
    de: "Eure Lebenspaläste stehen in Opposition: gegensätzliche Rhythmen, die sich leicht auslösen. Macht „wer zuerst nachgibt“ zur Regel statt zum Wettkampf.",
    ja: "二人の命宮の地支は相衝で、テンポが正反対のため互いに引き金を引きやすい。「どちらが先に引くか」を勝負ではなくルールにしてください。",
    ko: "두 사람의 명궁 지지가 상충으로, 속도가 반대여서 서로를 자극하기 쉽습니다. '누가 먼저 물러서는가'를 경쟁이 아니라 규칙으로 만드세요.",
  },
  },
  D5: {
    benign: {
    zh: "双方的生年四化没有直接冲入对方的核心宫位，付出与回报大体对等。",
    en: "Neither chart’s birth transformations land directly on the other’s core palaces — giving and receiving stay roughly balanced.",
    es: "Las transformaciones natales de ninguna carta caen directamente en los palacios centrales de la otra: dar y recibir se mantienen más o menos equilibrados.",
    fr: "Les transformations natales d'aucune carte ne tombent directement sur les palais centraux de l'autre : donner et recevoir restent à peu près équilibrés.",
    de: "Die Geburts-Transformationen keiner Karte treffen direkt die Kernpaläste der anderen: Geben und Nehmen bleiben etwa ausgeglichen.",
    ja: "どちらの生年四化も相手の中核宮位に直接かかっておらず、与えることと受け取ることはおおむね釣り合っています。",
    ko: "어느 쪽 생년 사화도 상대의 핵심 궁위에 직접 닿지 않아, 주고받는 것이 대체로 균형을 이룹니다.",
  },
    oneJi: {
    zh: "有一方的化忌落入对方核心宫位，那一方在关系里更容易感到消耗；需要把付出说出来，而不是默默记分。",
    en: "One chart’s transformation-of-obstruction lands on the other’s core palace, so that person drains faster. Name the effort instead of keeping score silently.",
    es: "La transformación de obstáculo de una carta cae en el palacio central de la otra: esa persona se desgasta antes. Nombren el esfuerzo en vez de llevar la cuenta en silencio.",
    fr: "La transformation d'obstacle d'une carte tombe sur le palais central de l'autre : cette personne se fatigue plus vite. Nommez l'effort au lieu de compter en silence.",
    de: "Die Hemmungs-Transformation einer Karte trifft den Kernpalast der anderen: Diese Person erschöpft schneller. Benennt den Aufwand, statt still Buch zu führen.",
    ja: "一方の化忌が相手の中核宮位にかかっており、その人は関係の中で消耗を感じやすい。黙って採点せず、尽くしていることを言葉にしてください。",
    ko: "한쪽의 화기가 상대의 핵심 궁위에 놓여 그 사람이 관계에서 소모를 더 느끼기 쉽습니다. 조용히 점수 매기지 말고 애쓰는 점을 말로 표현하세요.",
  },
    mutualJi: {
    zh: "双方的化忌互相落入对方核心宫位，容易形成“都在付出、都觉得不被看见”的循环；需要外部规则打断它。",
    en: "Both charts’ obstruction transformations land on each other’s core palaces, creating a loop of “both giving, neither seen”. It needs an outside rule to break.",
    es: "Las transformaciones de obstáculo de ambos caen en los palacios centrales del otro, creando un bucle de «los dos dan, ninguno se siente visto». Hace falta una regla externa que lo rompa.",
    fr: "Les transformations d'obstacle des deux cartes tombent sur les palais centraux de l'autre, créant une boucle « tous deux donnent, aucun ne se sent vu ». Il faut une règle extérieure pour la briser.",
    de: "Die Hemmungs-Transformationen beider Karten treffen die Kernpaläste des anderen und bilden eine Schleife aus „beide geben, keiner wird gesehen“. Es braucht eine äußere Regel, um sie zu brechen.",
    ja: "双方の化忌が互いの中核宮位にかかり、「二人とも尽くしているのに、どちらも見てもらえていない」という循環になりやすい。外側のルールで断ち切る必要があります。",
    ko: "양쪽 화기가 서로의 핵심 궁위에 놓여 '둘 다 주는데 아무도 인정받지 못한다'는 순환이 생기기 쉽습니다. 이를 끊을 외부 규칙이 필요합니다.",
  },
  },
};

const JI_SENTENCE: Copy = {
    zh: "其中一方夫妻宫带化忌，这一维更容易积累没被说出口的情绪账，付出需要被明确讲出来。",
    en: "One Spouse Palace carries an obstruction transformation, so unspoken resentment accumulates more easily here — the effort needs to be said out loud.",
    es: "Uno de los Palacios del Cónyuge lleva una transformación de obstáculo: aquí se acumulan más fácilmente cuentas emocionales no dichas, y el esfuerzo debe expresarse en voz alta.",
    fr: "Un Palais du Conjoint porte une transformation d'obstacle : les comptes émotionnels non dits s'y accumulent plus facilement, et l'effort doit être dit à voix haute.",
    de: "Ein Partnerpalast trägt eine Hemmungs-Transformation: Ungesagtes sammelt sich hier leichter an, und der Aufwand muss ausgesprochen werden.",
    ja: "一方の夫婦宮に化忌があり、この項目は言われないままの感情の借りがたまりやすい。尽くしていることは明確に言葉にする必要があります。",
    ko: "한쪽 배우자궁에 화기가 있어 이 항목은 말하지 않은 감정의 빚이 쌓이기 쉽습니다. 애쓰는 부분은 분명히 말로 해야 합니다.",
  };

const ADVICE: Record<BandKey, Copy[]> = {
  excellent: [
    {
    zh: "把分歧限定在具体事件上，不要上升到“你不在乎我”。",
    en: "Keep disagreements on the specific event; don’t escalate to “you don’t care”.",
    es: "Mantengan los desacuerdos en el hecho concreto; no lo conviertan en «no te importo».",
    fr: "Gardez les désaccords sur le fait précis ; ne les transformez pas en « tu ne tiens pas à moi ».",
    de: "Begrenzt Meinungsverschiedenheiten auf den konkreten Anlass; macht daraus kein „dir liegt nichts an mir“.",
    ja: "意見の相違は具体的な出来事にとどめ、「私を大事に思っていない」にまで広げないこと。",
    ko: "의견 차이는 구체적인 사건에 머물게 하고, '당신은 나를 신경 쓰지 않는다'로 확대하지 마세요.",
  },
    {
    zh: "每月留一次不谈事务的相处时间，维持默契。",
    en: "Reserve one agenda-free evening a month to keep the rapport alive.",
    es: "Reserven una noche al mes sin temas prácticos para mantener la complicidad.",
    fr: "Réservez une soirée par mois sans sujets pratiques pour entretenir la complicité.",
    de: "Reserviert euch einmal im Monat einen Abend ohne Sachthemen, um das Einvernehmen zu pflegen.",
    ja: "月に一度、実務的な話題を出さない時間を確保して、息の合い方を保ってください。",
    ko: "한 달에 한 번은 실무적인 이야기를 하지 않는 시간을 두어 호흡을 유지하세요.",
  },
  ],
  good: [
    {
    zh: "冲突升级前约定 20 分钟冷静期，再回来把话说完。",
    en: "Agree on a 20-minute cooling period before returning to finish the conversation.",
    es: "Antes de que el conflicto escale, acuerden 20 minutos de pausa y vuelvan a terminar la conversación.",
    fr: "Avant que le conflit monte, convenez d'une pause de 20 minutes, puis revenez terminer la conversation.",
    de: "Bevor der Konflikt eskaliert, vereinbart 20 Minuten Pause und kommt dann zurück, um das Gespräch zu Ende zu führen.",
    ja: "衝突が大きくなる前に20分の冷却時間を決め、その後で話を最後まで戻してください。",
    ko: "갈등이 커지기 전에 20분의 냉각 시간을 정하고, 다시 돌아와 대화를 끝까지 마무리하세요.",
  },
    {
    zh: "重要决定先说结论，再说理由，减少来回解释。",
    en: "Lead with the conclusion on big decisions, then the reasoning.",
    es: "En las decisiones importantes, digan primero la conclusión y luego el motivo, para evitar explicaciones de ida y vuelta.",
    fr: "Pour les décisions importantes, dites d'abord la conclusion, puis la raison, pour éviter les allers-retours.",
    de: "Bei wichtigen Entscheidungen zuerst das Ergebnis nennen, dann die Begründung – das spart Hin und Her.",
    ja: "重要な決定は結論を先に、理由を後に伝えると、往復の説明が減ります。",
    ko: "중요한 결정은 결론을 먼저, 이유를 나중에 말하면 주고받는 설명이 줄어듭니다.",
  },
  ],
  workable: [
    {
    zh: "把“默认做法”写下来：钱怎么花、假期怎么安排、和双方家庭的距离。",
    en: "Write down your defaults: money, holidays, and distance from each family.",
    es: "Pongan por escrito sus «formas por defecto»: el dinero, las vacaciones y la distancia con cada familia.",
    fr: "Écrivez vos « fonctionnements par défaut » : l'argent, les vacances et la distance avec chaque famille.",
    de: "Schreibt eure „Standardregelungen“ auf: Geld, Urlaub und Nähe zu beiden Familien.",
    ja: "「いつものやり方」を書き出してください。お金の使い方、休暇の組み方、双方の家族との距離。",
    ko: "'기본 방식'을 적어 두세요. 돈을 쓰는 방식, 휴가 계획, 양가와의 거리.",
  },
    {
    zh: "每周一次 15 分钟的同步，只讲状态，不讲对错。",
    en: "Hold a 15-minute weekly sync about state, not right or wrong.",
    es: "Una sincronización semanal de 15 minutos, solo para el estado de cada uno, no para tener razón.",
    fr: "Un point hebdomadaire de 15 minutes sur l'état de chacun, pas sur qui a raison.",
    de: "Ein wöchentlicher 15-Minuten-Abgleich nur über den Zustand, nicht über Recht und Unrecht.",
    ja: "週に一度15分、正しさではなく互いの状態だけを共有する時間を持ってください。",
    ko: "주 1회 15분, 옳고 그름이 아니라 서로의 상태만 나누는 시간을 가지세요.",
  },
  ],
  challenging: [
    {
    zh: "争议话题设定轮次：一人说 5 分钟，另一人复述后再回应。",
    en: "Use turns on charged topics: five minutes each, repeat back before responding.",
    es: "En temas delicados usen turnos: cinco minutos cada uno, y repetir lo dicho antes de responder.",
    fr: "Sur les sujets sensibles, procédez par tours : cinq minutes chacun, et reformulez avant de répondre.",
    de: "Bei heiklen Themen in Runden: je fünf Minuten, und vor der Antwort wiederholen, was gesagt wurde.",
    ja: "敏感な話題は交代制にしてください。一人5分、相手の話を復唱してから応答します。",
    ko: "민감한 주제는 순서를 정하세요. 한 사람 5분, 상대 말을 되짚은 뒤 응답합니다.",
  },
    {
    zh: "把“我需要空间”提前说明成常规，而不是临场消失。",
    en: "Make “I need space” a stated norm instead of a sudden withdrawal.",
    es: "Conviertan «necesito espacio» en una norma dicha de antemano, no en una desaparición repentina.",
    fr: "Faites de « j'ai besoin d'espace » une norme annoncée, pas une disparition soudaine.",
    de: "Macht „ich brauche Raum“ zur vorher genannten Regel statt zum plötzlichen Verschwinden.",
    ja: "「一人の時間が必要」を、その場での消失ではなく事前に共有する決まりごとにしてください。",
    ko: "'혼자만의 시간이 필요해'를 갑작스러운 자리 이탈이 아니라 미리 말해두는 규칙으로 만드세요.",
  },
  ],
  tense: [
    {
    zh: "先处理节奏，不处理对错：约定什么时候谈，比谈什么更重要。",
    en: "Fix the rhythm before the content: when you talk matters more than what you talk about.",
    es: "Primero el ritmo, no la razón: cuándo hablan importa más que de qué hablan.",
    fr: "Le rythme avant le contenu : quand vous parlez compte plus que ce dont vous parlez.",
    de: "Erst der Rhythmus, dann der Inhalt: Wann ihr sprecht, zählt mehr als worüber.",
    ja: "まずテンポ、次に正しさ。何を話すかより、いつ話すかのほうが重要です。",
    ko: "먼저 속도, 다음이 옳고 그름입니다. 무엇을 말하는지보다 언제 말하는지가 더 중요합니다.",
  },
    {
    zh: "给关系设一个外部检查点（每月一次复盘），避免问题只在爆发时被看见。",
    en: "Set an external checkpoint — a monthly review — so issues surface before they explode.",
    es: "Pongan un punto de control externo — una revisión mensual — para que los problemas aparezcan antes de estallar.",
    fr: "Instaurez un point de contrôle externe — une revue mensuelle — pour que les problèmes surgissent avant d'exploser.",
    de: "Setzt einen externen Kontrollpunkt – eine monatliche Rückschau – damit Probleme vor dem Knall auftauchen.",
    ja: "関係に外部のチェックポイント（月1回の振り返り）を設け、問題が爆発してから見つかるのを避けてください。",
    ko: "관계에 외부 점검 지점(월 1회 돌아보기)을 두어 문제가 터진 뒤에야 드러나지 않게 하세요.",
  },
  ],
};

const DISCLAIMER: Copy = {
    zh: "本报告只描述两张命盘的结构关系，不预测关系结果，也不构成任何决策建议。",
    en: "This report describes structural relationships between two charts. It does not predict outcomes and is not advice.",
    es: "Este informe describe relaciones estructurales entre dos cartas. No predice resultados ni constituye asesoramiento.",
    fr: "Ce rapport décrit les relations structurelles entre deux cartes. Il ne prédit aucun résultat et ne constitue pas un conseil.",
    de: "Dieser Bericht beschreibt strukturelle Beziehungen zwischen zwei Karten. Er sagt keine Ergebnisse voraus und ist keine Beratung.",
    ja: "本レポートは二つの命盤の構造的な関係を述べるものであり、関係の結果を予測するものではなく、いかなる助言でもありません。",
    ko: "이 보고서는 두 명반의 구조적 관계를 설명하며, 관계의 결과를 예측하지 않고 어떤 조언도 아닙니다.",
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

function lookup(table: Record<string, Copy> | undefined, note: string, lang: string, fallbackKey = 'unknown'): string {
  const hit = table?.[note] ?? table?.[fallbackKey];
  return hit ? pickCopy(hit, lang) : '';
}

/** 化忌在部分维度上只是附加状态（如 plainJi），取基础文案后再补一句，避免落到“信息不完整”。 */
function dimBody(key: DimensionKey, note: string, lang: string): string {
  const table = DIM_BODY[key];
  const exact = table?.[note];
  if (exact) return pickCopy(exact, lang);

  const hasJi = note.endsWith('Ji');
  const base = hasJi ? note.slice(0, -2) : note;
  const body = lookup(table, base, lang);
  return hasJi ? `${body} ${pickCopy(JI_SENTENCE, lang)}`.trim() : body;
}

/** 完整报告：五维 + 建议。 */
export function buildContent(scores: SynastryScores, lang: string): SynastryContent {
  const dims = (Object.keys(scores.dims) as DimensionKey[]).map((key) => ({
    key,
    heading: pickCopy(DIM_HEADING[key], lang),
    body: dimBody(key, scores.dims[key].note, lang),
  }));

  return {
    summary: pickCopy(BAND[scores.band], lang),
    bandLabel: pickCopy(BAND_LABEL[scores.band], lang),
    dims,
    advice: ADVICE[scores.band].map((a) => pickCopy(a, lang)),
    disclaimer: pickCopy(DISCLAIMER, lang),
  };
}

/** 免费预览：只给区间、一个维度摘要和 2 条建议，付费内容不得出现在响应里。 */
export function buildPreview(scores: SynastryScores, lang: string) {
  const key: DimensionKey = 'D2';
  return {
    bandLabel: pickCopy(BAND_LABEL[scores.band], lang),
    summary: pickCopy(BAND[scores.band], lang),
    oneDimension: {
      key,
      heading: pickCopy(DIM_HEADING[key], lang),
      body: dimBody(key, scores.dims[key].note, lang),
    },
    advice: ADVICE[scores.band].slice(0, 2).map((a) => pickCopy(a, lang)),
    disclaimer: pickCopy(DISCLAIMER, lang),
  };
}
