import type { Lang } from '@/lib/i18n';

/**
 * 「怎么读这份报告」的文案唯一来源。
 *
 * 生成时写入数据库的文本会随版本过时；展示层用同一份模板重新拼一次，
 * 旧报告也能拿到当前文案（见 app/report/[id]/page.tsx）。
 * 这里只放纯字符串，不依赖引擎，避免被客户端页面打包时拖入重模块。
 */
const COPY: Record<'intro' | 'timeUnknown' | 'timeClock' | 'timeCorrected' | 'dst' | 'closing', Record<Lang, string>> = {
  intro: {
    zh: '这是一份用来对照自己的参考，不是预言。',
    en: 'A reading to reflect on, not a forecast. ',
    es: 'Una lectura para contrastar contigo, no un pronóstico. ',
    fr: 'Une lecture à confronter à vous-même, pas une prédiction. ',
    de: 'Eine Deutung zum Abgleichen mit dir selbst, keine Vorhersage. ',
    ja: 'これは自分と照らし合わせるための参考であり、予言ではありません。',
    ko: '이건 자신과 견주어 보는 참고 자료이지, 예언이 아니에요. ',
  },
  timeUnknown: {
    zh: '出生时间不确定，所以没有涉及具体时辰的判断。',
    en: 'Birth time is unknown, so nothing rests on a specific hour. ',
    es: 'La hora de nacimiento es incierta, así que nada depende de una hora concreta. ',
    fr: 'L’heure de naissance est inconnue : rien ne dépend d’une heure précise. ',
    de: 'Die Geburtszeit ist unbekannt, also hängt nichts an einer bestimmten Stunde. ',
    ja: '出生時刻が不明なため、特定の時辰に関わる判断は含みません。',
    ko: '태어난 시간이 확실하지 않아 특정 시진에 기대는 판단은 넣지 않았어요. ',
  },
  timeClock: {
    zh: '时间按你填的当地钟表时间算。',
    en: 'Time is taken as the local clock reading you entered. ',
    es: 'La hora se toma del reloj local que indicaste. ',
    fr: 'L’heure retenue est celle du réveil local que vous avez saisie. ',
    de: 'Die Zeit gilt als die eingegebene lokale Uhrzeit. ',
    ja: '時刻は入力された現地の時計時刻をそのまま使います。',
    ko: '시간은 입력하신 현지 시계 시각을 그대로 썼어요. ',
  },
  timeCorrected: {
    zh: '时间已按出生地点校正。',
    en: 'Time is adjusted for your birth location. ',
    es: 'La hora está ajustada a tu lugar de nacimiento. ',
    fr: 'L’heure est ajustée selon votre lieu de naissance. ',
    de: 'Die Zeit ist auf deinen Geburtsort abgestimmt. ',
    ja: '時刻は出生地に合わせて補正しています。',
    ko: '시간은 출생지에 맞춰 보정했어요. ',
  },
  dst: {
    zh: '你出生那年有夏令时，这个偏移已经算进去了，不用自己加减一小时。',
    en: 'Daylight saving was in effect that year; that offset is already applied — nothing to adjust. ',
    es: 'Ese año regía el horario de verano; ese desfase ya está aplicado, sin ajustes manuales. ',
    fr: 'L’heure d’été s’appliquait cette année-là ; ce décalage est déjà appliqué, sans réglage manuel. ',
    de: 'In jenem Jahr galt die Sommerzeit; dieser Versatz ist bereits eingerechnet – keine manuelle Korrektur nötig. ',
    ja: '生まれた年は夏時間が実施されていました。その差はすでに反映済みで、手動調整は不要です。',
    ko: '태어난 해에는 서머타임이 있었어요. 그 차이는 이미 반영되어 있어 직접 조정할 필요가 없어요. ',
  },
  closing: {
    zh: '我们不预测结果，也不替你做决定。准不准，最终由你的经历来验证。',
    en: "We don't predict outcomes, and we don't decide for you. Whether it holds up is for your own life to confirm.",
    es: 'No predecimos resultados ni decidimos por ti. Si acierta o no, lo confirma tu propia vida.',
    fr: 'Nous ne prédisons aucun résultat et ne décidons pas à votre place. C’est votre vie qui dira si cela vous parle.',
    de: 'Wir sagen keine Ergebnisse voraus und entscheiden nicht für dich. Ob es zutrifft, zeigt sich in deinem Leben.',
    ja: '結果を予測することも、代わりに決めることもありません。当たっているかどうかは、あなたの経験が確かめてくれます。',
    ko: '결과를 예측하지도, 대신 결정하지도 않아요. 맞는지는 결국 당신의 경험이 확인해 줄 거예요.',
  },
};

export type CaveatTimeStatus = 'unknown' | 'clock' | 'corrected';

/** 拼出「怎么读这份报告」的正文：定位一句 + 时间口径 + 夏令时（如有）+ 边界两句。 */
export function composeCaveats(
  lang: Lang,
  opts: { timeStatus: CaveatTimeStatus; hasDST?: boolean },
): string {
  const time = opts.timeStatus === 'unknown'
    ? COPY.timeUnknown[lang]
    : opts.timeStatus === 'clock'
      ? COPY.timeClock[lang]
      : COPY.timeCorrected[lang];
  return COPY.intro[lang] + time + (opts.hasDST ? COPY.dst[lang] : '') + COPY.closing[lang];
}