import type { Lang } from '@/lib/i18n';

/** 单人「关系模式」页与分享页的文案（七语种）。 */
export interface MeStrings {
  eyebrow: string;
  title: string;
  intro: string;
  attraction: string;
  invest: string;
  drain: string;
  submit: string;
  running: string;
  invalid: string;
  shareTitle: string;
  shareHint: string;
  copy: string;
  copied: string;
  shareUnavailable: string;
  ctaFull: string;
  landingCta: string;
}

export interface ShareStrings {
  eyebrow: string;
  title: string;
  intro: string;
  cta: string;
  ctaHint: string;
  loading: string;
  expired: string;
}

export const ME_UI: Record<Lang, MeStrings> = {
  zh: {
    eyebrow: '关系模式',
    title: '先看你这一半',
    intro: '填一次自己的出生资料，先看你在关系里的模式，再生成一条链接发给对方。',
    attraction: '你被谁吸引',
    invest: '你怎么投入',
    drain: '你在哪里消耗',
    submit: '生成我的关系模式',
    running: '正在计算…',
    invalid: '请把出生日期、出生地和时区填完。',
    shareTitle: '把链接发给对方',
    shareHint: '对方打开后会看到「他眼中的你」，想看双向合盘再填自己的资料。',
    copy: '复制链接',
    copied: '已复制',
    shareUnavailable: '暂时无法生成分享链接，内容仍可查看。',
    ctaFull: '直接做双向合盘',
    landingCta: '先看自己那一半',
  },
  en: {
    eyebrow: 'Relationship pattern',
    title: 'Start with your half',
    intro: 'Enter your birth details once to see how you show up in relationships, then send the link to the other person.',
    attraction: 'Who draws you in',
    invest: 'How you invest',
    drain: 'Where you get drained',
    submit: 'Show my pattern',
    running: 'Calculating…',
    invalid: 'Please fill in birth date, place and timezone.',
    shareTitle: 'Send the link to them',
    shareHint: 'They will see how they appear in your chart. If they want the two-way reading, they add their own details.',
    copy: 'Copy link',
    copied: 'Copied',
    shareUnavailable: 'Sharing is unavailable right now. The reading still works.',
    ctaFull: 'Do the two-person chart',
    landingCta: 'Start with your half',
  },
  es: {
    eyebrow: 'Patrón de relación',
    title: 'Empieza por tu mitad',
    intro: 'Introduce tus datos de nacimiento una vez para ver cómo te relacionas y luego envía el enlace a la otra persona.',
    attraction: 'Quién te atrae',
    invest: 'Cómo te implicas',
    drain: 'Dónde te agotas',
    submit: 'Ver mi patrón',
    running: 'Calculando…',
    invalid: 'Completa fecha, lugar y zona horaria.',
    shareTitle: 'Envía el enlace',
    shareHint: 'La otra persona verá cómo aparece en tu carta. Si quiere la lectura de dos personas, añade sus datos.',
    copy: 'Copiar enlace',
    copied: 'Copiado',
    shareUnavailable: 'El enlace no está disponible ahora. La lectura sigue funcionando.',
    ctaFull: 'Hacer la carta de dos',
    landingCta: 'Empieza por tu mitad',
  },
  fr: {
    eyebrow: 'Schéma relationnel',
    title: 'Commencez par votre moitié',
    intro: 'Renseignez une fois vos données de naissance pour voir comment vous fonctionnez en relation, puis envoyez le lien à l’autre personne.',
    attraction: 'Qui vous attire',
    invest: 'Comment vous vous investissez',
    drain: 'Où vous vous épuisez',
    submit: 'Voir mon schéma',
    running: 'Calcul en cours…',
    invalid: 'Complétez la date, le lieu et le fuseau horaire.',
    shareTitle: 'Envoyez le lien',
    shareHint: 'L’autre personne verra comment elle apparaît dans votre carte. Pour la lecture à deux, elle ajoute ses données.',
    copy: 'Copier le lien',
    copied: 'Copié',
    shareUnavailable: 'Le partage est indisponible pour le moment. La lecture reste accessible.',
    ctaFull: 'Faire la carte à deux',
    landingCta: 'Commencez par votre moitié',
  },
  de: {
    eyebrow: 'Beziehungsmuster',
    title: 'Beginne mit deiner Hälfte',
    intro: 'Trage einmal deine Geburtsdaten ein, sieh dein Beziehungsmuster und schicke den Link dann an die andere Person.',
    attraction: 'Wer dich anzieht',
    invest: 'Wie du dich einbringst',
    drain: 'Wo du dich verlierst',
    submit: 'Mein Muster anzeigen',
    running: 'Wird berechnet…',
    invalid: 'Bitte Geburtsdatum, Ort und Zeitzone ausfüllen.',
    shareTitle: 'Schicke den Link',
    shareHint: 'Die andere Person sieht, wie sie in deinem Chart erscheint. Für die gemeinsame Lesung trägt sie eigene Daten ein.',
    copy: 'Link kopieren',
    copied: 'Kopiert',
    shareUnavailable: 'Teilen ist derzeit nicht möglich. Die Lesung funktioniert weiterhin.',
    ctaFull: 'Gemeinsame Karte erstellen',
    landingCta: 'Beginne mit deiner Hälfte',
  },
  ja: {
    eyebrow: '関係のパターン',
    title: 'まず自分の半分から',
    intro: '生年月日を一度入力すると、関係の中での自分のパターンが見えます。そのあとリンクを相手に送ってください。',
    attraction: '惹かれる相手',
    invest: '尽くし方',
    drain: '消耗する場面',
    submit: '自分のパターンを見る',
    running: '計算中…',
    invalid: '生年月日・出生地・タイムゾーンを入力してください。',
    shareTitle: 'リンクを相手に送る',
    shareHint: '相手はあなたの命盤の中で自分がどう見えるかを見られます。二人の合盤を見たい場合は自分の情報を入力します。',
    copy: 'リンクをコピー',
    copied: 'コピーしました',
    shareUnavailable: '現在リンクを作成できません。内容は表示できます。',
    ctaFull: '二人の合盤を見る',
    landingCta: 'まず自分の半分から',
  },
  ko: {
    eyebrow: '관계 패턴',
    title: '먼저 나의 절반부터',
    intro: '출생 정보를 한 번 입력하면 관계에서의 나의 패턴을 볼 수 있습니다. 그다음 링크를 상대에게 보내세요.',
    attraction: '끌리는 사람',
    invest: '몰입하는 방식',
    drain: '지치는 지점',
    submit: '내 패턴 보기',
    running: '계산 중…',
    invalid: '생년월일, 출생지, 시간대를 모두 입력해 주세요.',
    shareTitle: '링크를 상대에게 보내기',
    shareHint: '상대는 내 명반 안에서 자신이 어떻게 보이는지 확인합니다. 두 사람의 합반을 보려면 자신의 정보를 입력합니다.',
    copy: '링크 복사',
    copied: '복사됨',
    shareUnavailable: '지금은 링크를 만들 수 없습니다. 내용은 계속 볼 수 있습니다.',
    ctaFull: '두 사람의 합반 보기',
    landingCta: '먼저 나의 절반부터',
  },
};

export const SHARE_UI: Record<Lang, ShareStrings> = {
  zh: {
    eyebrow: '来自一份合盘',
    title: '在对方眼里，你的样子',
    intro: '这段话来自对方的命盘：它描述的是对方对伴侣的期待模板，而不是你本人的样子。',
    cta: '也想看我们两个人的合盘',
    ctaHint: '填你自己的出生资料，先看免费部分。',
    loading: '正在打开…',
    expired: '这个链接已过期或不存在。',
  },
  en: {
    eyebrow: 'From a synastry reading',
    title: 'How you look in their eyes',
    intro: 'This comes from the other person’s chart: it describes their template for a partner, not who you are.',
    cta: 'See our two-person chart',
    ctaHint: 'Add your own birth details to view the free part.',
    loading: 'Opening…',
    expired: 'This link has expired or does not exist.',
  },
  es: {
    eyebrow: 'De una lectura de sinastría',
    title: 'Cómo te ve la otra persona',
    intro: 'Esto proviene de la carta de la otra persona: describe su plantilla de pareja, no quién eres tú.',
    cta: 'Ver nuestra carta de dos',
    ctaHint: 'Añade tus datos de nacimiento para ver la parte gratuita.',
    loading: 'Abriendo…',
    expired: 'Este enlace caducó o no existe.',
  },
  fr: {
    eyebrow: 'Extrait d’une lecture de synastrie',
    title: 'Comment l’autre personne vous voit',
    intro: 'Ce texte vient de sa carte : il décrit son modèle de partenaire, pas qui vous êtes.',
    cta: 'Voir notre carte à deux',
    ctaHint: 'Ajoutez vos données de naissance pour voir la partie gratuite.',
    loading: 'Ouverture…',
    expired: 'Ce lien a expiré ou n’existe pas.',
  },
  de: {
    eyebrow: 'Aus einer Synastrie-Lesung',
    title: 'Wie du in ihren Augen wirkst',
    intro: 'Das stammt aus dem Chart der anderen Person: Es beschreibt ihr Bild von einem Partner, nicht dich.',
    cta: 'Unsere gemeinsame Karte ansehen',
    ctaHint: 'Trage deine Geburtsdaten ein, um den kostenlosen Teil zu sehen.',
    loading: 'Wird geöffnet…',
    expired: 'Dieser Link ist abgelaufen oder existiert nicht.',
  },
  ja: {
    eyebrow: '合盤からの抜粋',
    title: '相手の目に映るあなた',
    intro: 'これは相手の命盤から出たものです。相手が求めるパートナーの型を描いており、あなた自身の姿ではありません。',
    cta: '二人の合盤を見る',
    ctaHint: '自分の生年月日を入力すると無料部分が見られます。',
    loading: '開いています…',
    expired: 'このリンクは期限切れか存在しません。',
  },
  ko: {
    eyebrow: '합반에서 발췌',
    title: '상대의 눈에 비친 나',
    intro: '이 내용은 상대의 명반에서 나온 것입니다. 상대가 기대하는 파트너의 틀을 설명하며, 나의 실제 모습은 아닙니다.',
    cta: '두 사람의 합반 보기',
    ctaHint: '내 출생 정보를 입력하면 무료 부분을 볼 수 있습니다.',
    loading: '여는 중…',
    expired: '이 링크는 만료되었거나 존재하지 않습니다.',
  },
};