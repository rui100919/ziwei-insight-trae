import type { Lang } from '@/lib/i18n';

/**
 * 合盘功能的界面文案（七语言集中管理）。
 *
 * 报告正文由后端 lib/synastry/content.ts 生成，这里只管页面外壳：
 * 落地页、表单、预览、付费卡、报告页与支付成功页。
 * 措辞只描述结构与可执行动作，不做关系判决。
 */

export type SynastryMeta = { title: string; description: string };

export const SYNASTRY_META: Record<Lang, {
  landing: SynastryMeta;
  form: SynastryMeta;
  reportTitle: string;
}> = {
  zh: {
    landing: {
      title: '紫微斗数合盘 · 两张命盘的结构解读',
      description:
        '输入两个人的出生资料，用紫微斗数五个维度看双方的相处结构：命宫契合、夫妻宫互参、福德宫、地支关系与四化互参。免费预览，完整报告 $14.99 一次解锁。',
    },
    form: {
      title: '填写合盘资料 · 紫微斗数合盘',
      description: '填写双方的出生日期、时间与地点，免费预览合盘结构；补全双方时辰后可以生成完整合盘报告。',
    },
    reportTitle: '合盘报告',
  },
  en: {
    landing: {
      title: 'Zi Wei Synastry · How Two Charts Fit Together',
      description:
        'Enter two sets of birth details and read the relationship structure across five Zi Wei dimensions: Life Palace, Spouse Palace, Fortune Palace, branch relations and the four transformations. Free preview, full report $14.99 one-time.',
    },
    form: {
      title: 'Synastry Birth Details · Zi Wei Synastry',
      description:
        'Enter both birth dates, times and places to preview the synastry structure for free; complete both birth times to generate the full report.',
    },
    reportTitle: 'Synastry report',
  },
  es: {
    landing: {
      title: 'Sinastría Zi Wei · Cómo encajan dos cartas',
      description:
        'Introduce los datos de nacimiento de dos personas y lee la estructura de la relación en cinco dimensiones del Zi Wei: Palacio de la Vida, Palacio del Cónyuge, Palacio de la Fortuna, relaciones de ramas y las cuatro transformaciones. Vista previa gratis, informe completo por 14,99 $ una sola vez.',
    },
    form: {
      title: 'Datos de nacimiento · Sinastría Zi Wei',
      description:
        'Introduce las fechas, horas y lugares de nacimiento de ambas personas para ver la estructura gratis; completa ambas horas para generar el informe completo.',
    },
    reportTitle: 'Informe de sinastría',
  },
  fr: {
    landing: {
      title: 'Synastrie Zi Wei · Comment deux thèmes s’accordent',
      description:
        'Saisissez les données de naissance de deux personnes et lisez la structure de la relation sur cinq dimensions Zi Wei : palais de la Vie, palais du Conjoint, palais de la Fortune, relations de branches et les quatre transformations. Aperçu gratuit, rapport complet à 14,99 $ en une fois.',
    },
    form: {
      title: 'Données de naissance · Synastrie Zi Wei',
      description:
        'Saisissez les dates, heures et lieux de naissance des deux personnes pour un aperçu gratuit ; complétez les deux heures pour générer le rapport complet.',
    },
    reportTitle: 'Rapport de synastrie',
  },
  de: {
    landing: {
      title: 'Zi-Wei-Synastrie · Wie zwei Horoskope zusammenpassen',
      description:
        'Gib zwei Geburtsdatensätze ein und lies die Beziehungsstruktur in fünf Zi-Wei-Dimensionen: Lebenspalast, Partnerpalast, Glückspalast, Zweigbeziehungen und die vier Wandlungen. Kostenlose Vorschau, Vollbericht einmalig 14,99 $.',
    },
    form: {
      title: 'Geburtsdaten · Zi-Wei-Synastrie',
      description:
        'Gib Geburtsdatum, Uhrzeit und Ort beider Personen ein, um die Struktur kostenlos zu sehen; mit beiden Geburtszeiten lässt sich der Vollbericht erstellen.',
    },
    reportTitle: 'Synastrie-Bericht',
  },
  ja: {
    landing: {
      title: '紫微斗数 相性鑑定 · 二つの命盤の構造',
      description:
        '二人の出生情報を入力し、紫微斗数の五つの軸で関係の構造を読みます：命宮の噛み合い、夫妻宮の相互参照、福徳宮、地支の関係、四化の相互参照。無料プレビュー、完全版レポートは14.99ドルの一度きり。',
    },
    form: {
      title: '相性鑑定の入力 · 紫微斗数',
      description: '二人の生年月日・時刻・出生地を入力すると構造を無料で確認できます。双方の時刻が揃うと完全版レポートを生成できます。',
    },
    reportTitle: '相性鑑定レポート',
  },
  ko: {
    landing: {
      title: '자미두수 궁합 · 두 명반의 구조 읽기',
      description:
        '두 사람의 출생 정보를 입력하고 자미두수 다섯 축으로 관계 구조를 읽습니다: 명궁 궁합, 부처궁 상호 참조, 복덕궁, 지지 관계, 사화 상호 참조. 무료 미리보기, 전체 리포트는 14.99달러 1회 결제.',
    },
    form: {
      title: '궁합 정보 입력 · 자미두수',
      description: '두 사람의 생년월일, 출생 시간, 출생지를 입력하면 구조를 무료로 확인할 수 있습니다. 양쪽 시간이 모두 있어야 전체 리포트를 생성할 수 있습니다.',
    },
    reportTitle: '궁합 리포트',
  },
};

export type LandingStrings = {
  eyebrow: string;
  title: string;
  intro: string;
  whatTitle: string;
  whatBody: string;
  dimsTitle: string;
  dims: { name: string; line: string }[];
  freeTitle: string;
  freeItems: string[];
  paidTitle: string;
  paidPrice: string;
  paidItems: string[];
  disclaimer: string;
  primaryCta: string;
  chartCta: string;
  sampleCta: string;
};

export type FormStrings = {
  eyebrow: string;
  title: string;
  intro: string;
  personA: string;
  personB: string;
  pairLabel: string;
  pairLabelPlaceholder: string;
  birthDate: string;
  birthTime: string;
  timeUnknown: string;
  timeUnknownNote: string;
  birthPlace: string;
  placeHint: string;
  gender: string;
  male: string;
  female: string;
  advanced: string;
  longitude: string;
  timezone: string;
  preview: string;
  previewing: string;
  previewHeading: string;
  adviceHeading: string;
  partialTitle: string;
  partialNote: string;
  errIncomplete: string;
  errRateLimited: string;
  errInvalid: string;
  errGeneric: string;
  unlockTitle: string;
  unlockIntro: string;
  unlockIncludes: string;
  unlockItems: string[];
  unlockCta: string;
  needLogin: string;
  paymentsUnavailable: string;
  checkoutClosed: string;
  generating: string;
  generatingNote: string;
  genRateLimited: string;
  genError: string;
  needTimeBoth: string;
  payRequired: string;
  paidTitle: string;
  paidNote: string;
  generateNow: string;
  draftRestored: string;
};

export type ReportStrings = {
  eyebrow: string;
  generated: string;
  pairFallback: string;
  dimsTitle: string;
  adviceTitle: string;
  disclaimerTitle: string;
  fine: string;
  back: string;
};

export type SuccessStrings = {
  unlocked: string;
  unlockedDesc: string;
  genNow: string;
};

export type SynastryStrings = {
  landing: LandingStrings;
  form: FormStrings;
  report: ReportStrings;
  success: SuccessStrings;
};

export const SYNASTRY_UI: Record<Lang, SynastryStrings> = {
  zh: {
    landing: {
      eyebrow: '合盘',
      title: '合盘：两张命盘的结构关系',
      intro:
        '合盘不是判断两个人会不会在一起，而是把两张盘的命宫、夫妻宫、福德宫、地支关系与四化并排放在一起，看哪些地方顺着走、哪些地方需要提前约定做法。',
      whatTitle: '合盘在看什么',
      whatBody:
        '同一件事，两个人默认的做法常常不同。合盘把这种差异拆成五个可以指认的结构，给出具体的相处动作，而不是一句结论。',
      dimsTitle: '五个维度',
      dims: [
        { name: '命宫契合', line: '两人的性格主轴是否同频，沟通成本有多高。' },
        { name: '夫妻宫互参', line: '彼此对伴侣的期待，是否正好落在对方的性格主轴上。' },
        { name: '福德宫', line: '放松方式与情绪节奏，独处和相处怎么协调。' },
        { name: '地支关系', line: '命宫地支是六合、三合、相冲还是没有关系，相处底色不同。' },
        { name: '四化互参', line: '生年四化是否冲入对方核心宫位，付出与消耗是否对等。' },
      ],
      freeTitle: '免费可以看到',
      freeItems: [
        '结构区间与一句总体描述',
        '「夫妻宫互参」这一维的完整解释',
        '两条可以马上使用的相处建议',
        '说明：只描述结构，不预测结果',
      ],
      paidTitle: '解锁完整合盘报告',
      paidPrice: '$14.99 一次性 · 不订阅',
      paidItems: [
        '五个维度的逐条解释',
        '每一维对应的具体情境与做法',
        '按结构给出的完整建议',
        '界面支持七种语言；报告正文目前提供中文与英文',
      ],
      disclaimer: '本报告只描述两张命盘的结构关系，不预测关系结果，也不构成任何决策建议。',
      primaryCta: '开始合盘',
      chartCta: '先排自己的命盘',
      sampleCta: '看完整报告样品',
    },
    form: {
      eyebrow: '合盘',
      title: '填写两个人的出生资料',
      intro: '合盘需要双方完整的出生时间与地点。时辰未知时可以先看预览，但无法生成完整报告。',
      personA: '甲方',
      personB: '乙方',
      pairLabel: '称呼（选填）',
      pairLabelPlaceholder: '例如：我和伴侣',
      birthDate: '出生日期',
      birthTime: '出生时间',
      timeUnknown: '时辰未知',
      timeUnknownNote: '时辰未知时宫位不成立，只能预览，不能生成完整合盘。',
      birthPlace: '出生地',
      placeHint: '输入城市后从下拉里选择',
      gender: '性别',
      male: '男',
      female: '女',
      advanced: '高级：时区与经度',
      longitude: '经度',
      timezone: '时区',
      preview: '免费预览',
      previewing: '正在计算…',
      previewHeading: '免费预览',
      adviceHeading: '可以先做的两件事',
      partialTitle: '当前为局部预览',
      partialNote:
        '有一方时辰未定，宫位信息不完整，以下内容只能作为方向参考；补全双方出生时间后才能生成完整报告。',
      errIncomplete: '请先填好两个人的出生日期、出生地，并从下拉里选择城市。',
      errRateLimited: '预览次数过多，请十分钟后再试。',
      errInvalid: '出生资料不完整，请检查日期、地点与时区。',
      errGeneric: '预览生成失败，请稍后再试。',
      unlockTitle: '解锁完整合盘报告',
      unlockIntro: '报告只依据两张命盘的实际结构生成，不展示判决式总分，也不预测关系结果。',
      unlockIncludes: '报告包含',
      unlockItems: [
        '五个维度的逐条文字解释',
        '每一维对应的相处情境与可执行做法',
        '按结构给出的完整建议',
        '界面支持七种语言；报告正文目前提供中文与英文',
      ],
      unlockCta: '解锁完整合盘 · $14.99',
      needLogin: '需要先登录才能购买，登录后会回到本页。',
      paymentsUnavailable: '本站暂未开通支付，暂时无法购买。',
      checkoutClosed: '合盘暂未开放购买，开放后这里会显示购买入口。',
      generating: '正在生成完整合盘…',
      generatingNote: '通常需要几秒钟，请不要关闭页面。',
      genRateLimited: '生成次数过多，请十分钟后再试。',
      genError: '生成失败，请稍后再试。',
      needTimeBoth: '合盘需要双方完整出生时间，补全后才能生成完整报告。',
      payRequired: '需要先解锁完整合盘报告，请在下方完成购买后再生成。',
      paidTitle: '付款已确认',
      paidNote: '已恢复你上次填写的资料，可以直接生成合盘报告。',
      generateNow: '一键生成合盘报告',
      draftRestored: '已恢复上次填写的出生资料。',
    },
    report: {
      eyebrow: '合盘报告',
      generated: '生成日期',
      pairFallback: '未命名合盘',
      dimsTitle: '五个维度',
      adviceTitle: '可以怎么做',
      disclaimerTitle: '说明',
      fine: '本报告只描述结构关系，不预测结果。仅供自我了解与文化研究，不构成任何决策建议。',
      back: '返回合盘表单',
    },
    success: {
      unlocked: '合盘报告已解锁',
      unlockedDesc: '付款已确认，你的账户可以生成完整合盘报告了。如果资料还留在本页缓存里，会为你自动恢复。',
      genNow: '去生成合盘报告',
    },
  },
  en: {
    landing: {
      eyebrow: 'Synastry',
      title: 'Synastry: how two charts fit together',
      intro:
        'A synastry reading is not a verdict on whether a relationship lasts. It places both charts side by side — Life Palace, Spouse Palace, Fortune Palace, branch relations and the four transformations — and shows where you flow and where you need to agree on a method in advance.',
      whatTitle: 'What a synastry reading looks at',
      whatBody:
        'Two people rarely default to the same way of handling the same situation. The reading separates that difference into five structures you can point to, and gives concrete ways to act instead of a single conclusion.',
      dimsTitle: 'Five dimensions',
      dims: [
        { name: 'Life Palace fit', line: 'Whether your core temperaments run at the same pace, and how much translation communication needs.' },
        { name: 'Spouse Palace cross-reference', line: 'Whether each person’s picture of a partner lands on the other’s core temperament.' },
        { name: 'Fortune Palace', line: 'How you relax, your emotional rhythm, and how alone time and together time fit.' },
        { name: 'Branch relations', line: 'Six-harmony, three-harmony, opposition or no relation between Life Palaces — different baseline chemistry.' },
        { name: 'Four transformations', line: 'Whether birth transformations land on the other’s core palaces, and whether giving and draining stay even.' },
      ],
      freeTitle: 'What you can see for free',
      freeItems: [
        'A structural band and one overall description',
        'The full explanation of the Spouse Palace dimension',
        'Two recommendations you can use right away',
        'A note: this describes structure, not outcomes',
      ],
      paidTitle: 'Unlock the full synastry report',
      paidPrice: '$14.99 one-time · no subscription',
      paidItems: [
        'A written explanation for each of the five dimensions',
        'The situations and methods attached to each dimension',
        'The full set of recommendations for your structure',
        'Interface in seven languages; report text is currently written in Chinese and English',
      ],
      disclaimer:
        'This report describes structural relationships between two charts. It does not predict outcomes and is not advice.',
      primaryCta: 'Start the synastry reading',
      chartCta: 'Chart your own first',
      sampleCta: 'See a sample full report',
    },
    form: {
      eyebrow: 'Synastry',
      title: 'Enter both sets of birth details',
      intro:
        'Synastry needs a complete birth time and place for both people. With an unknown hour you can still preview, but the full report cannot be generated.',
      personA: 'Person A',
      personB: 'Person B',
      pairLabel: 'Label (optional)',
      pairLabelPlaceholder: 'e.g. Me and my partner',
      birthDate: 'Birth date',
      birthTime: 'Birth time',
      timeUnknown: 'Hour unknown',
      timeUnknownNote: 'Without the hour the palaces do not hold, so you can preview but not generate the full report.',
      birthPlace: 'Birth place',
      placeHint: 'Type a city, then pick from the list',
      gender: 'Gender',
      male: 'Male',
      female: 'Female',
      advanced: 'Advanced: timezone and longitude',
      longitude: 'Longitude',
      timezone: 'Timezone',
      preview: 'Free preview',
      previewing: 'Calculating…',
      previewHeading: 'Free preview',
      adviceHeading: 'Two things you can do first',
      partialTitle: 'Partial preview',
      partialNote:
        'One birth hour is unknown, so the palace information is incomplete. Treat the below as direction only; complete both birth times to generate the full report.',
      errIncomplete: 'Fill in both birth dates and places, and pick a city from the list.',
      errRateLimited: 'Too many previews. Please try again in ten minutes.',
      errInvalid: 'The birth details are incomplete. Check date, place and timezone.',
      errGeneric: 'The preview could not be generated. Please try again later.',
      unlockTitle: 'Unlock the full synastry report',
      unlockIntro:
        'The report is generated only from the actual structure of the two charts. It shows no verdict-style score and does not predict the outcome of the relationship.',
      unlockIncludes: 'The report includes',
      unlockItems: [
        'A written explanation for each of the five dimensions',
        'The situations and actionable methods for each dimension',
        'The full set of recommendations for your structure',
        'Interface in seven languages; report text is currently written in Chinese and English',
      ],
      unlockCta: 'Unlock the full synastry · $14.99',
      needLogin: 'Sign in to purchase. You will return to this page afterwards.',
      paymentsUnavailable: 'Payments are not enabled on this site yet, so the report cannot be purchased now.',
      checkoutClosed: 'Synastry purchases are not open yet. The purchase option will appear here once they open.',
      generating: 'Generating the full synastry…',
      generatingNote: 'This usually takes a few seconds. Please keep this page open.',
      genRateLimited: 'Too many generations. Please try again in ten minutes.',
      genError: 'Generation failed. Please try again later.',
      needTimeBoth: 'Synastry needs a complete birth time for both people before the full report can be generated.',
      payRequired: 'The full synastry report is not unlocked yet. Complete the purchase below, then generate it.',
      paidTitle: 'Payment confirmed',
      paidNote: 'Your earlier birth details have been restored. You can generate the synastry report now.',
      generateNow: 'Generate the synastry report',
      draftRestored: 'Your previously entered birth details have been restored.',
    },
    report: {
      eyebrow: 'Synastry report',
      generated: 'Generated',
      pairFallback: 'Untitled synastry',
      dimsTitle: 'Five dimensions',
      adviceTitle: 'What you can do',
      disclaimerTitle: 'Note',
      fine: 'This report describes structural relationships only and does not predict outcomes. It is for self-reflection and cultural research, not advice.',
      back: 'Back to the synastry form',
    },
    success: {
      unlocked: 'Synastry report unlocked',
      unlockedDesc: 'Payment confirmed — your account can now generate the full synastry report. If your details are still cached on this page, they will be restored.',
      genNow: 'Generate the synastry report',
    },
  },
  es: {
    landing: {
      eyebrow: 'Sinastría',
      title: 'Sinastría: cómo encajan dos cartas',
      intro:
        'La sinastría no decide si una relación va a durar. Coloca las dos cartas lado a lado —Palacio de la Vida, Palacio del Cónyuge, Palacio de la Fortuna, relaciones de ramas y las cuatro transformaciones— y muestra dónde fluye y dónde conviene acordar un método de antemano.',
      whatTitle: 'Qué mira una sinastría',
      whatBody:
        'Dos personas rara vez reaccionan igual ante la misma situación. La lectura separa esa diferencia en cinco estructuras identificables y propone formas concretas de actuar en lugar de una conclusión.',
      dimsTitle: 'Cinco dimensiones',
      dims: [
        { name: 'Encaje del Palacio de la Vida', line: 'Si los temperamentos van al mismo ritmo y cuánta traducción necesita la comunicación.' },
        { name: 'Referencia cruzada del Palacio del Cónyuge', line: 'Si la idea que cada uno tiene de pareja cae sobre el temperamento del otro.' },
        { name: 'Palacio de la Fortuna', line: 'Cómo se relajan, el ritmo emocional y cómo encajan el tiempo a solas y el compartido.' },
        { name: 'Relaciones de ramas', line: 'Seis armonías, tres armonías, oposición o ninguna relación entre palacios: distinto fondo de convivencia.' },
        { name: 'Cuatro transformaciones', line: 'Si las transformaciones natales caen en los palacios centrales del otro y si dar y gastar quedan equilibrados.' },
      ],
      freeTitle: 'Lo que puedes ver gratis',
      freeItems: [
        'Una franja estructural y una descripción general',
        'La explicación completa de la dimensión del Palacio del Cónyuge',
        'Dos recomendaciones que puedes usar de inmediato',
        'Una nota: describe estructura, no resultados',
      ],
      paidTitle: 'Desbloquear el informe completo de sinastría',
      paidPrice: '14,99 $ una sola vez · sin suscripción',
      paidItems: [
        'Una explicación escrita para cada una de las cinco dimensiones',
        'Las situaciones y los métodos asociados a cada dimensión',
        'El conjunto completo de recomendaciones para vuestra estructura',
        'Interfaz en siete idiomas; el texto del informe está por ahora en chino e inglés',
      ],
      disclaimer:
        'Este informe describe relaciones estructurales entre dos cartas. No predice resultados ni constituye un consejo.',
      primaryCta: 'Empezar la sinastría',
      chartCta: 'Primero tu propia carta',
      sampleCta: 'Ver un informe de ejemplo',
    },
    form: {
      eyebrow: 'Sinastría',
      title: 'Introduce los datos de nacimiento de ambos',
      intro:
        'La sinastría necesita la hora y el lugar de nacimiento completos de las dos personas. Con la hora sin definir puedes ver la vista previa, pero no generar el informe completo.',
      personA: 'Persona A',
      personB: 'Persona B',
      pairLabel: 'Etiqueta (opcional)',
      pairLabelPlaceholder: 'p. ej. Mi pareja y yo',
      birthDate: 'Fecha de nacimiento',
      birthTime: 'Hora de nacimiento',
      timeUnknown: 'Hora sin definir',
      timeUnknownNote: 'Sin la hora los palacios no se sostienen: puedes ver la vista previa, pero no generar el informe completo.',
      birthPlace: 'Lugar de nacimiento',
      placeHint: 'Escribe una ciudad y elige de la lista',
      gender: 'Sexo',
      male: 'Hombre',
      female: 'Mujer',
      advanced: 'Avanzado: zona horaria y longitud',
      longitude: 'Longitud',
      timezone: 'Zona horaria',
      preview: 'Vista previa gratis',
      previewing: 'Calculando…',
      previewHeading: 'Vista previa gratis',
      adviceHeading: 'Dos cosas que puedes hacer ya',
      partialTitle: 'Vista previa parcial',
      partialNote:
        'Falta la hora de una de las personas, así que la información de los palacios está incompleta. Toma lo siguiente como orientación; completa ambas horas para generar el informe completo.',
      errIncomplete: 'Completa las fechas y lugares de nacimiento de ambos y elige una ciudad de la lista.',
      errRateLimited: 'Demasiadas vistas previas. Vuelve a intentarlo en diez minutos.',
      errInvalid: 'Los datos de nacimiento están incompletos. Revisa fecha, lugar y zona horaria.',
      errGeneric: 'No se pudo generar la vista previa. Inténtalo más tarde.',
      unlockTitle: 'Desbloquear el informe completo de sinastría',
      unlockIntro:
        'El informe se genera solo a partir de la estructura real de las dos cartas. No muestra una puntuación condenatoria ni predice el resultado de la relación.',
      unlockIncludes: 'El informe incluye',
      unlockItems: [
        'Una explicación escrita para cada una de las cinco dimensiones',
        'Las situaciones y métodos concretos de cada dimensión',
        'El conjunto completo de recomendaciones para vuestra estructura',
        'Interfaz en siete idiomas; el texto del informe está por ahora en chino e inglés',
      ],
      unlockCta: 'Desbloquear la sinastría · 14,99 $',
      needLogin: 'Inicia sesión para comprar. Después volverás a esta página.',
      paymentsUnavailable: 'Este sitio aún no tiene pagos activos, así que ahora no se puede comprar.',
      checkoutClosed: 'La compra de la sinastría aún no está disponible. Cuando se abra, la opción aparecerá aquí.',
      generating: 'Generando la sinastría completa…',
      generatingNote: 'Suele tardar unos segundos. No cierres esta página.',
      genRateLimited: 'Demasiadas generaciones. Vuelve a intentarlo en diez minutos.',
      genError: 'La generación falló. Inténtalo más tarde.',
      needTimeBoth: 'La sinastría necesita la hora de nacimiento completa de ambas personas para generar el informe.',
      payRequired: 'El informe completo aún no está desbloqueado. Completa la compra abajo y luego genéralo.',
      paidTitle: 'Pago confirmado',
      paidNote: 'Hemos recuperado los datos que introdujiste antes. Ya puedes generar el informe de sinastría.',
      generateNow: 'Generar el informe de sinastría',
      draftRestored: 'Se han recuperado los datos de nacimiento anteriores.',
    },
    report: {
      eyebrow: 'Informe de sinastría',
      generated: 'Generado',
      pairFallback: 'Sinastría sin título',
      dimsTitle: 'Cinco dimensiones',
      adviceTitle: 'Qué puedes hacer',
      disclaimerTitle: 'Nota',
      fine: 'Este informe solo describe relaciones estructurales y no predice resultados. Es para autoconocimiento e investigación cultural, no es un consejo.',
      back: 'Volver al formulario de sinastría',
    },
    success: {
      unlocked: 'Informe de sinastría desbloqueado',
      unlockedDesc: 'Pago confirmado: tu cuenta ya puede generar el informe completo de sinastría. Si tus datos siguen en la caché de esta página, se recuperarán.',
      genNow: 'Generar el informe de sinastría',
    },
  },
  fr: {
    landing: {
      eyebrow: 'Synastrie',
      title: 'Synastrie : comment deux thèmes s’accordent',
      intro:
        'La synastrie ne dit pas si une relation va durer. Elle place les deux thèmes côte à côte — palais de la Vie, palais du Conjoint, palais de la Fortune, relations de branches et les quatre transformations — et montre où ça coule et où il faut convenir d’une méthode à l’avance.',
      whatTitle: 'Ce que regarde une synastrie',
      whatBody:
        'Deux personnes réagissent rarement de la même façon à la même situation. La lecture sépare cet écart en cinq structures identifiables et propose des façons d’agir concrètes plutôt qu’une conclusion.',
      dimsTitle: 'Cinq dimensions',
      dims: [
        { name: 'Accord du palais de la Vie', line: 'Si les tempéraments vont au même rythme et combien de traduction demande la communication.' },
        { name: 'Renvoi du palais du Conjoint', line: 'Si l’image que chacun a d’un partenaire tombe sur le tempérament de l’autre.' },
        { name: 'Palais de la Fortune', line: 'La façon de se détendre, le rythme émotionnel, l’équilibre entre temps seul et temps partagé.' },
        { name: 'Relations de branches', line: 'Six harmonies, trois harmonies, opposition ou aucune relation entre palais : un fond de vie commune différent.' },
        { name: 'Quatre transformations', line: 'Si les transformations natales tombent sur les palais centraux de l’autre et si donner et dépenser restent équilibrés.' },
      ],
      freeTitle: 'Ce que vous voyez gratuitement',
      freeItems: [
        'Une bande structurelle et une description générale',
        'L’explication complète de la dimension du palais du Conjoint',
        'Deux recommandations utilisables tout de suite',
        'Une note : cela décrit une structure, pas un résultat',
      ],
      paidTitle: 'Débloquer le rapport de synastrie complet',
      paidPrice: '14,99 $ en une fois · sans abonnement',
      paidItems: [
        'Une explication écrite pour chacune des cinq dimensions',
        'Les situations et les méthodes associées à chaque dimension',
        'L’ensemble des recommandations pour votre structure',
        'Interface en sept langues ; le texte du rapport est pour l’instant en chinois et en anglais',
      ],
      disclaimer:
        'Ce rapport décrit les relations structurelles entre deux thèmes. Il ne prédit aucun résultat et ne constitue pas un conseil.',
      primaryCta: 'Commencer la synastrie',
      chartCta: 'D’abord votre propre thème',
      sampleCta: 'Voir un rapport d’exemple',
    },
    form: {
      eyebrow: 'Synastrie',
      title: 'Saisissez les données de naissance des deux personnes',
      intro:
        'La synastrie exige l’heure et le lieu de naissance complets des deux personnes. Avec une heure inconnue, l’aperçu reste possible mais le rapport complet ne peut pas être généré.',
      personA: 'Personne A',
      personB: 'Personne B',
      pairLabel: 'Libellé (facultatif)',
      pairLabelPlaceholder: 'ex. Mon partenaire et moi',
      birthDate: 'Date de naissance',
      birthTime: 'Heure de naissance',
      timeUnknown: 'Heure inconnue',
      timeUnknownNote: 'Sans l’heure, les palais ne tiennent pas : l’aperçu est possible, pas le rapport complet.',
      birthPlace: 'Lieu de naissance',
      placeHint: 'Tapez une ville puis choisissez dans la liste',
      gender: 'Sexe',
      male: 'Homme',
      female: 'Femme',
      advanced: 'Avancé : fuseau horaire et longitude',
      longitude: 'Longitude',
      timezone: 'Fuseau horaire',
      preview: 'Aperçu gratuit',
      previewing: 'Calcul en cours…',
      previewHeading: 'Aperçu gratuit',
      adviceHeading: 'Deux choses à faire dès maintenant',
      partialTitle: 'Aperçu partiel',
      partialNote:
        'L’heure de l’une des personnes est inconnue : les informations de palais sont incomplètes. Prenez la suite comme une orientation ; complétez les deux heures pour générer le rapport complet.',
      errIncomplete: 'Renseignez les dates et lieux de naissance des deux personnes, et choisissez une ville dans la liste.',
      errRateLimited: 'Trop d’aperçus. Réessayez dans dix minutes.',
      errInvalid: 'Les données de naissance sont incomplètes. Vérifiez la date, le lieu et le fuseau horaire.',
      errGeneric: 'L’aperçu n’a pas pu être généré. Réessayez plus tard.',
      unlockTitle: 'Débloquer le rapport de synastrie complet',
      unlockIntro:
        'Le rapport est généré uniquement à partir de la structure réelle des deux thèmes. Il n’affiche pas de score tranchant et ne prédit pas l’issue de la relation.',
      unlockIncludes: 'Le rapport comprend',
      unlockItems: [
        'Une explication écrite pour chacune des cinq dimensions',
        'Les situations et méthodes concrètes de chaque dimension',
        'L’ensemble des recommandations pour votre structure',
        'Interface en sept langues ; le texte du rapport est pour l’instant en chinois et en anglais',
      ],
      unlockCta: 'Débloquer la synastrie · 14,99 $',
      needLogin: 'Connectez-vous pour acheter. Vous reviendrez ensuite sur cette page.',
      paymentsUnavailable: 'Les paiements ne sont pas encore activés sur ce site ; l’achat est impossible pour le moment.',
      checkoutClosed: 'L’achat de la synastrie n’est pas encore ouvert. L’option apparaîtra ici dès l’ouverture.',
      generating: 'Génération de la synastrie complète…',
      generatingNote: 'Cela prend généralement quelques secondes. Gardez cette page ouverte.',
      genRateLimited: 'Trop de générations. Réessayez dans dix minutes.',
      genError: 'La génération a échoué. Réessayez plus tard.',
      needTimeBoth: 'La synastrie exige l’heure de naissance complète des deux personnes pour générer le rapport.',
      payRequired: 'Le rapport complet n’est pas encore débloqué. Terminez l’achat ci-dessous, puis générez-le.',
      paidTitle: 'Paiement confirmé',
      paidNote: 'Vos données précédentes ont été restaurées. Vous pouvez générer le rapport de synastrie.',
      generateNow: 'Générer le rapport de synastrie',
      draftRestored: 'Les données de naissance précédentes ont été restaurées.',
    },
    report: {
      eyebrow: 'Rapport de synastrie',
      generated: 'Généré le',
      pairFallback: 'Synastrie sans titre',
      dimsTitle: 'Cinq dimensions',
      adviceTitle: 'Ce que vous pouvez faire',
      disclaimerTitle: 'Note',
      fine: 'Ce rapport décrit uniquement des relations structurelles et ne prédit aucun résultat. Il sert à la réflexion personnelle et à la recherche culturelle, pas de conseil.',
      back: 'Retour au formulaire de synastrie',
    },
    success: {
      unlocked: 'Rapport de synastrie débloqué',
      unlockedDesc: 'Paiement confirmé : votre compte peut désormais générer le rapport de synastrie complet. Si vos données sont encore en cache sur cette page, elles seront restaurées.',
      genNow: 'Générer le rapport de synastrie',
    },
  },
  de: {
    landing: {
      eyebrow: 'Synastrie',
      title: 'Synastrie: wie zwei Horoskope zusammenpassen',
      intro:
        'Synastrie entscheidet nicht, ob eine Beziehung hält. Sie stellt beide Horoskope nebeneinander — Lebenspalast, Partnerpalast, Glückspalast, Zweigbeziehungen und die vier Wandlungen — und zeigt, wo es läuft und wo ihr vorher eine Methode vereinbaren solltet.',
      whatTitle: 'Was eine Synastrie betrachtet',
      whatBody:
        'Zwei Menschen reagieren selten gleich auf dieselbe Situation. Die Deutung trennt diesen Unterschied in fünf benennbare Strukturen und gibt konkrete Handlungsweisen statt eines Urteils.',
      dimsTitle: 'Fünf Dimensionen',
      dims: [
        { name: 'Passung des Lebenspalasts', line: 'Ob die Kerntemperamente im selben Takt laufen und wie viel Übersetzung die Kommunikation braucht.' },
        { name: 'Wechselseitiger Partnerpalast', line: 'Ob das Bild, das jeder von einem Partner hat, auf das Temperament des anderen trifft.' },
        { name: 'Glückspalast', line: 'Wie ihr euch erholt, euer emotionaler Rhythmus und wie Zeit allein und zu zweit zusammenpassen.' },
        { name: 'Zweigbeziehungen', line: 'Sechserharmonie, Dreierharmonie, Gegensatz oder keine Beziehung: unterschiedlicher Grundton im Alltag.' },
        { name: 'Vier Wandlungen', line: 'Ob die Geburtswandlungen auf den Kernpalästen des anderen landen und Geben und Verbrauchen ausgeglichen bleiben.' },
      ],
      freeTitle: 'Was du kostenlos siehst',
      freeItems: [
        'Ein Strukturbereich und eine Gesamtbeschreibung',
        'Die vollständige Erklärung der Partnerpalast-Dimension',
        'Zwei Empfehlungen, die du sofort nutzen kannst',
        'Ein Hinweis: beschreibt Struktur, nicht Ausgang',
      ],
      paidTitle: 'Vollständigen Synastrie-Bericht freischalten',
      paidPrice: '14,99 $ einmalig · kein Abo',
      paidItems: [
        'Eine schriftliche Erklärung zu jeder der fünf Dimensionen',
        'Die Situationen und Methoden zu jeder Dimension',
        'Die vollständigen Empfehlungen für eure Struktur',
        'Oberfläche in sieben Sprachen; der Berichtstext ist derzeit auf Chinesisch und Englisch verfügbar',
      ],
      disclaimer:
        'Dieser Bericht beschreibt strukturelle Beziehungen zwischen zwei Horoskopen. Er sagt keinen Ausgang voraus und ist keine Beratung.',
      primaryCta: 'Synastrie starten',
      chartCta: 'Erst das eigene Horoskop',
      sampleCta: 'Beispielbericht ansehen',
    },
    form: {
      eyebrow: 'Synastrie',
      title: 'Geburtsdaten beider Personen eingeben',
      intro:
        'Synastrie braucht Geburtszeit und Geburtsort beider Personen vollständig. Bei unbekannter Stunde ist die Vorschau möglich, der Vollbericht aber nicht.',
      personA: 'Person A',
      personB: 'Person B',
      pairLabel: 'Bezeichnung (optional)',
      pairLabelPlaceholder: 'z. B. Ich und mein Partner',
      birthDate: 'Geburtsdatum',
      birthTime: 'Geburtszeit',
      timeUnknown: 'Stunde unbekannt',
      timeUnknownNote: 'Ohne Stunde tragen die Paläste nicht: Vorschau ja, Vollbericht nein.',
      birthPlace: 'Geburtsort',
      placeHint: 'Stadt eingeben und aus der Liste wählen',
      gender: 'Geschlecht',
      male: 'Männlich',
      female: 'Weiblich',
      advanced: 'Erweitert: Zeitzone und Längengrad',
      longitude: 'Längengrad',
      timezone: 'Zeitzone',
      preview: 'Kostenlose Vorschau',
      previewing: 'Wird berechnet…',
      previewHeading: 'Kostenlose Vorschau',
      adviceHeading: 'Zwei Dinge, die du gleich tun kannst',
      partialTitle: 'Teilweise Vorschau',
      partialNote:
        'Bei einer Person fehlt die Geburtsstunde, daher sind die Palastinformationen unvollständig. Nimm das Folgende als Richtung; ergänze beide Zeiten für den Vollbericht.',
      errIncomplete: 'Gib Geburtsdatum und Geburtsort beider Personen ein und wähle eine Stadt aus der Liste.',
      errRateLimited: 'Zu viele Vorschauen. Bitte in zehn Minuten erneut versuchen.',
      errInvalid: 'Die Geburtsdaten sind unvollständig. Prüfe Datum, Ort und Zeitzone.',
      errGeneric: 'Die Vorschau konnte nicht erstellt werden. Bitte später erneut versuchen.',
      unlockTitle: 'Vollständigen Synastrie-Bericht freischalten',
      unlockIntro:
        'Der Bericht entsteht ausschließlich aus der tatsächlichen Struktur beider Horoskope. Er zeigt keine urteilende Punktzahl und sagt keinen Ausgang der Beziehung voraus.',
      unlockIncludes: 'Der Bericht enthält',
      unlockItems: [
        'Eine schriftliche Erklärung zu jeder der fünf Dimensionen',
        'Die Situationen und konkreten Methoden je Dimension',
        'Die vollständigen Empfehlungen für eure Struktur',
        'Oberfläche in sieben Sprachen; der Berichtstext ist derzeit auf Chinesisch und Englisch verfügbar',
      ],
      unlockCta: 'Synastrie freischalten · 14,99 $',
      needLogin: 'Zum Kaufen bitte anmelden. Danach kehrst du auf diese Seite zurück.',
      paymentsUnavailable: 'Zahlungen sind auf dieser Seite noch nicht aktiv, ein Kauf ist derzeit nicht möglich.',
      checkoutClosed: 'Der Kauf der Synastrie ist noch nicht freigegeben. Sobald er öffnet, erscheint die Option hier.',
      generating: 'Vollständige Synastrie wird erstellt…',
      generatingNote: 'Das dauert meist einige Sekunden. Bitte lass die Seite offen.',
      genRateLimited: 'Zu viele Erstellungen. Bitte in zehn Minuten erneut versuchen.',
      genError: 'Die Erstellung ist fehlgeschlagen. Bitte später erneut versuchen.',
      needTimeBoth: 'Für den Vollbericht braucht die Synastrie die vollständige Geburtszeit beider Personen.',
      payRequired: 'Der Vollbericht ist noch nicht freigeschaltet. Schließe unten den Kauf ab und erstelle ihn danach.',
      paidTitle: 'Zahlung bestätigt',
      paidNote: 'Deine früheren Geburtsdaten wurden wiederhergestellt. Du kannst den Synastrie-Bericht jetzt erstellen.',
      generateNow: 'Synastrie-Bericht erstellen',
      draftRestored: 'Die zuvor eingegebenen Geburtsdaten wurden wiederhergestellt.',
    },
    report: {
      eyebrow: 'Synastrie-Bericht',
      generated: 'Erstellt am',
      pairFallback: 'Unbenannte Synastrie',
      dimsTitle: 'Fünf Dimensionen',
      adviceTitle: 'Was du tun kannst',
      disclaimerTitle: 'Hinweis',
      fine: 'Dieser Bericht beschreibt nur strukturelle Beziehungen und sagt keine Ergebnisse voraus. Er dient der Selbstreflexion und kulturellen Forschung, nicht als Beratung.',
      back: 'Zurück zum Synastrie-Formular',
    },
    success: {
      unlocked: 'Synastrie-Bericht freigeschaltet',
      unlockedDesc: 'Zahlung bestätigt — dein Konto kann jetzt den vollständigen Synastrie-Bericht erstellen. Liegen deine Daten noch im Cache dieser Seite, werden sie wiederhergestellt.',
      genNow: 'Synastrie-Bericht erstellen',
    },
  },
  ja: {
    landing: {
      eyebrow: '相性鑑定',
      title: '相性鑑定：二つの命盤の構造',
      intro:
        '相性鑑定は「付き合うべきか」を決めるものではありません。二つの命盤の命宮・夫妻宮・福徳宮・地支の関係・四化を並べ、どこが自然に進み、どこに前もってやり方を決めておくべきかを示します。',
      whatTitle: '相性鑑定が見るもの',
      whatBody:
        '同じ出来事でも、二人の既定の対応はしばしば異なります。その差を五つの指し示せる構造に分け、結論ではなく具体的な関わり方を示します。',
      dimsTitle: '五つの軸',
      dims: [
        { name: '命宮の噛み合い', line: '性格の主轴が同じテンポか、意思疎通にどれだけ翻訳が要るか。' },
        { name: '夫妻宮の相互参照', line: '相手に求める像が、相手の性格の主轴に重なるか。' },
        { name: '福徳宮', line: '休み方と感情のリズム、一人の時間と二人の時間の調整。' },
        { name: '地支の関係', line: '命宮の地支が六合・三合・相衝・無関係かで、日常の下地が変わる。' },
        { name: '四化の相互参照', line: '生年の四化が相手の中心宮に入るか、与える量と消耗が釣り合うか。' },
      ],
      freeTitle: '無料で見られる内容',
      freeItems: [
        '構造の区分と全体の一言説明',
        '「夫妻宮の相互参照」一軸の全文',
        'すぐ使える提案を二つ',
        '注記：構造を述べるもので、結果を予測しません',
      ],
      paidTitle: '完全版の相性レポートを解除',
      paidPrice: '14.99ドル 一度きり · サブスクなし',
      paidItems: [
        '五つの軸それぞれの文章による説明',
        '各軸に対応する具体的な場面とやり方',
        '構造に基づく提案の全体',
        '画面は七言語に対応。本文は現在、中国語と英語で提供しています',
      ],
      disclaimer: '本レポートは二つの命盤の構造的な関係を述べるもので、結果を予測せず、助言でもありません。',
      primaryCta: '相性鑑定をはじめる',
      chartCta: 'まず自分の命盤を出す',
      sampleCta: '完全版レポートのサンプルを見る',
    },
    form: {
      eyebrow: '相性鑑定',
      title: '二人の出生情報を入力',
      intro:
        '相性鑑定には双方の出生時刻と出生地が必要です。時刻が不明な場合はプレビューのみ可能で、完全版レポートは生成できません。',
      personA: '一人目',
      personB: '二人目',
      pairLabel: '呼び名（任意）',
      pairLabelPlaceholder: '例：私とパートナー',
      birthDate: '生年月日',
      birthTime: '出生時刻',
      timeUnknown: '時刻不明',
      timeUnknownNote: '時刻が不明だと宮が成立しないため、プレビューのみで完全版は生成できません。',
      birthPlace: '出生地',
      placeHint: '都市名を入力し、一覧から選択',
      gender: '性別',
      male: '男性',
      female: '女性',
      advanced: '詳細：タイムゾーンと経度',
      longitude: '経度',
      timezone: 'タイムゾーン',
      preview: '無料プレビュー',
      previewing: '計算中…',
      previewHeading: '無料プレビュー',
      adviceHeading: 'まず実行できる二つ',
      partialTitle: '部分的なプレビュー',
      partialNote:
        '一方の時刻が未定のため宮の情報が不完全です。以下は方向性としてお読みください。双方の時刻が揃うと完全版を生成できます。',
      errIncomplete: '二人の生年月日と出生地を入力し、一覧から都市を選んでください。',
      errRateLimited: 'プレビュー回数が多すぎます。10分後に再度お試しください。',
      errInvalid: '出生情報が不完全です。日付・場所・タイムゾーンをご確認ください。',
      errGeneric: 'プレビューを生成できませんでした。しばらくしてからお試しください。',
      unlockTitle: '完全版の相性レポートを解除',
      unlockIntro:
        'レポートは二つの命盤の実際の構造だけから生成します。断定的な点数は出さず、関係の結果も予測しません。',
      unlockIncludes: 'レポートの内容',
      unlockItems: [
        '五つの軸それぞれの文章による説明',
        '各軸に対応する場面と実行できるやり方',
        '構造に基づく提案の全体',
        '画面は七言語に対応。本文は現在、中国語と英語で提供しています',
      ],
      unlockCta: '完全版を解除 · 14.99ドル',
      needLogin: '購入にはログインが必要です。ログイン後このページに戻ります。',
      paymentsUnavailable: 'このサイトはまだ決済が有効でないため、現在は購入できません。',
      checkoutClosed: '相性鑑定の販売はまだ開始していません。開始後にここへ購入ボタンが表示されます。',
      generating: '完全版を生成しています…',
      generatingNote: '通常数秒で完了します。ページを閉じないでください。',
      genRateLimited: '生成回数が多すぎます。10分後に再度お試しください。',
      genError: '生成に失敗しました。しばらくしてからお試しください。',
      needTimeBoth: '完全版の生成には双方の出生時刻が必要です。',
      payRequired: '完全版の相性レポートはまだ解除されていません。下で購入を済ませてから生成してください。',
      paidTitle: '支払いを確認しました',
      paidNote: '前回入力した情報を復元しました。そのまま相性レポートを生成できます。',
      generateNow: '相性レポートを生成',
      draftRestored: '前回入力した出生情報を復元しました。',
    },
    report: {
      eyebrow: '相性レポート',
      generated: '生成日',
      pairFallback: '名称未設定の相性',
      dimsTitle: '五つの軸',
      adviceTitle: 'できること',
      disclaimerTitle: '注記',
      fine: '本レポートは構造的な関係のみを述べ、結果を予測しません。自己理解と文化研究のためのもので、助言ではありません。',
      back: '相性入力に戻る',
    },
    success: {
      unlocked: '相性レポートを解除しました',
      unlockedDesc: '支払いが確認され、アカウントで完全版の相性レポートを生成できるようになりました。このページに情報が残っていれば復元します。',
      genNow: '相性レポートを生成する',
    },
  },
  ko: {
    landing: {
      eyebrow: '궁합',
      title: '궁합: 두 명반의 구조 읽기',
      intro:
        '궁합은 두 사람이 함께해야 하는지를 판정하지 않습니다. 두 명반의 명궁, 부처궁, 복덕궁, 지지 관계, 사화를 나란히 놓고 어디가 자연스럽게 흐르고 어디에 미리 방식을 정해야 하는지 보여 줍니다.',
      whatTitle: '궁합이 보는 것',
      whatBody:
        '같은 일에도 두 사람의 기본 대응은 자주 다릅니다. 그 차이를 다섯 가지 짚을 수 있는 구조로 나누고, 결론 대신 구체적인 관계 방식을 제시합니다.',
      dimsTitle: '다섯 축',
      dims: [
        { name: '명궁 궁합', line: '성격의 주축이 같은 속도인지, 의사소통에 얼마나 번역이 필요한지.' },
        { name: '부처궁 상호 참조', line: '서로가 생각하는 배우자의 모습이 상대의 성격 주축에 닿는지.' },
        { name: '복덕궁', line: '쉬는 방식과 감정 리듬, 혼자 있는 시간과 함께 있는 시간의 조율.' },
        { name: '지지 관계', line: '명궁 지지가 육합·삼합·상충·무관계인지에 따라 일상의 바탕이 달라집니다.' },
        { name: '사화 상호 참조', line: '생년 사화가 상대의 핵심 궁에 들어가는지, 주는 것과 소모가 균형인지.' },
      ],
      freeTitle: '무료로 볼 수 있는 것',
      freeItems: [
        '구조 구간과 한 줄 총평',
        '‘부처궁 상호 참조’ 축의 전체 설명',
        '바로 쓸 수 있는 제안 두 가지',
        '설명: 구조를 말하며 결과를 예측하지 않습니다',
      ],
      paidTitle: '전체 궁합 리포트 잠금 해제',
      paidPrice: '14.99달러 1회 결제 · 구독 없음',
      paidItems: [
        '다섯 축 각각의 글로 된 설명',
        '각 축에 대응하는 구체적 상황과 방법',
        '구조에 근거한 전체 제안',
        '인터페이스는 7개 언어를 지원하며, 리포트 본문은 현재 중국어와 영어로 제공됩니다',
      ],
      disclaimer: '이 리포트는 두 명반의 구조적 관계를 설명할 뿐 결과를 예측하지 않으며 조언이 아닙니다.',
      primaryCta: '궁합 시작하기',
      chartCta: '먼저 내 명반 보기',
      sampleCta: '전체 리포트 예시 보기',
    },
    form: {
      eyebrow: '궁합',
      title: '두 사람의 출생 정보 입력',
      intro:
        '궁합에는 두 사람의 출생 시간과 출생지가 모두 필요합니다. 시간을 모르면 미리보기만 가능하고 전체 리포트는 생성할 수 없습니다.',
      personA: '첫 번째 사람',
      personB: '두 번째 사람',
      pairLabel: '이름 (선택)',
      pairLabelPlaceholder: '예: 나와 파트너',
      birthDate: '생년월일',
      birthTime: '출생 시간',
      timeUnknown: '시간 미정',
      timeUnknownNote: '시간이 없으면 궁이 성립하지 않아 미리보기만 가능하고 전체 리포트는 생성할 수 없습니다.',
      birthPlace: '출생지',
      placeHint: '도시를 입력하고 목록에서 선택',
      gender: '성별',
      male: '남성',
      female: '여성',
      advanced: '고급: 시간대와 경도',
      longitude: '경도',
      timezone: '시간대',
      preview: '무료 미리보기',
      previewing: '계산 중…',
      previewHeading: '무료 미리보기',
      adviceHeading: '지금 할 수 있는 두 가지',
      partialTitle: '부분 미리보기',
      partialNote:
        '한쪽 시간이 미정이라 궁 정보가 불완전합니다. 아래 내용은 방향 참고로만 보고, 두 사람의 시간을 채우면 전체 리포트를 생성할 수 있습니다.',
      errIncomplete: '두 사람의 생년월일과 출생지를 입력하고 목록에서 도시를 선택해 주세요.',
      errRateLimited: '미리보기 횟수가 많습니다. 10분 후 다시 시도해 주세요.',
      errInvalid: '출생 정보가 불완전합니다. 날짜, 장소, 시간대를 확인해 주세요.',
      errGeneric: '미리보기를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      unlockTitle: '전체 궁합 리포트 잠금 해제',
      unlockIntro:
        '리포트는 두 명반의 실제 구조만으로 생성합니다. 단정적인 점수를 보여 주지 않고 관계의 결과도 예측하지 않습니다.',
      unlockIncludes: '리포트 구성',
      unlockItems: [
        '다섯 축 각각의 글로 된 설명',
        '각 축에 대응하는 상황과 실행 가능한 방법',
        '구조에 근거한 전체 제안',
        '인터페이스는 7개 언어를 지원하며, 리포트 본문은 현재 중국어와 영어로 제공됩니다',
      ],
      unlockCta: '전체 궁합 잠금 해제 · 14.99달러',
      needLogin: '구매하려면 로그인이 필요합니다. 로그인 후 이 페이지로 돌아옵니다.',
      paymentsUnavailable: '이 사이트는 아직 결제가 활성화되지 않아 지금은 구매할 수 없습니다.',
      checkoutClosed: '궁합 리포트 판매는 아직 열리지 않았습니다. 판매가 시작되면 여기에 구매 버튼이 표시됩니다.',
      generating: '전체 궁합을 생성하는 중…',
      generatingNote: '보통 몇 초 걸립니다. 페이지를 닫지 말아 주세요.',
      genRateLimited: '생성 횟수가 많습니다. 10분 후 다시 시도해 주세요.',
      genError: '생성에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      needTimeBoth: '전체 리포트를 생성하려면 두 사람의 출생 시간이 모두 필요합니다.',
      payRequired: '전체 궁합 리포트가 아직 잠금 해제되지 않았습니다. 아래에서 결제를 마친 뒤 생성해 주세요.',
      paidTitle: '결제가 확인되었습니다',
      paidNote: '이전에 입력한 정보를 복원했습니다. 바로 궁합 리포트를 생성할 수 있습니다.',
      generateNow: '궁합 리포트 생성하기',
      draftRestored: '이전에 입력한 출생 정보를 복원했습니다.',
    },
    report: {
      eyebrow: '궁합 리포트',
      generated: '생성일',
      pairFallback: '이름 없는 궁합',
      dimsTitle: '다섯 축',
      adviceTitle: '할 수 있는 일',
      disclaimerTitle: '설명',
      fine: '이 리포트는 구조적 관계만 설명하며 결과를 예측하지 않습니다. 자기 이해와 문화 연구를 위한 것이며 조언이 아닙니다.',
      back: '궁합 입력으로 돌아가기',
    },
    success: {
      unlocked: '궁합 리포트 잠금 해제',
      unlockedDesc: '결제가 확인되어 계정에서 전체 궁합 리포트를 생성할 수 있습니다. 이 페이지에 정보가 남아 있으면 자동으로 복원합니다.',
      genNow: '궁합 리포트 생성하러 가기',
    },
  },
};