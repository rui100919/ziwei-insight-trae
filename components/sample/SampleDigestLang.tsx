import { buildChart } from '@/lib/engine';
import { generateFullReading } from '@/lib/full-report';
import { SAMPLE_BIRTH } from '@/lib/sample-birth';
import { t, type Lang } from '@/lib/i18n';

/**
 * 服务端样例解读（七语言共用一份）。
 *
 * 中文页原先手写文案，韩语页则直接用引擎排出同一张虚构命盘、走既有报告模板生成正文。
 * 这里把那套做法抽成一份组件：语言由调用页传入，文案与站内其它页面共用同一份术语，
 * 爬虫不执行 JS 也能在服务端 HTML 里读到对应语言的长文。
 *
 * 仅可在服务端组件里使用（lib/full-report 依赖服务端的格局判定）。
 */
const TITLE: Record<Lang, string> = {
  zh: '一张虚构命盘，读遍十二宫',
  en: 'One fictional chart, read palace by palace',
  es: 'Una carta ficticia, palacio por palacio',
  fr: 'Un thème fictif, palais par palais',
  de: 'Ein fiktives Horoskop, Palast für Palast',
  ja: '架空の命盤で、十二宮を読む',
  ko: '가상의 명반 하나로 열두 궁을 읽는 법',
};

const NOTE: Record<Lang, string> = {
  zh: '这份样例只展示解读的句子与密度，不包含完整报告里的十二段大限与当前阶段。命盘由开源引擎计算，解读只引用盘面上真实存在的星曜与四化。以上内容为虚构样例，只描述倾向，不替你做出任何决定。',
  en: 'This sample only shows the sentences and density of a reading; it does not include the twelve phases and current stage of the full report. The chart is calculated by an open-source engine, and the reading quotes only the stars and transformations that are actually in it. The content is a fictional sample: it describes tendencies and makes no decision for you.',
  es: 'Esta muestra solo enseña las frases y la densidad de una lectura; no incluye las doce etapas ni la etapa actual del informe completo. La carta la calcula un motor de código abierto y la lectura solo cita las estrellas y transformaciones que están realmente en ella. El contenido es un ejemplo ficticio: describe tendencias y no decide nada por ti.',
  fr: 'Cet exemple ne montre que les phrases et la densité d’une lecture ; il n’inclut ni les douze périodes ni la phase actuelle du rapport complet. Le thème est calculé par un moteur open source et la lecture ne cite que les étoiles et transformations réellement présentes. Le contenu est un exemple fictif : il décrit des tendances et ne décide rien à votre place.',
  de: 'Dieses Beispiel zeigt nur die Sätze und die Dichte einer Deutung; die zwölf Phasen und die aktuelle Phase des Vollberichts fehlen. Das Horoskop berechnet eine Open-Source-Engine, und die Deutung zitiert nur Sterne und Wandlungen, die tatsächlich darin stehen. Der Inhalt ist ein fiktives Beispiel: Er beschreibt Tendenzen und trifft keine Entscheidung für dich.',
  ja: 'このサンプルは解読の文章と密度のみを示すもので、完全版レポートに含まれる十二段の大限と現在の段階は含みません。命盤はオープンソースエンジンが計算し、解読は盤面に実際にある星と四化のみを引用します。内容は架空の例であり、傾向を説明するだけで、何かを代わりに決めるものではありません。',
  ko: '이 예시는 해석의 문장과 밀도만 보여 드리며, 전체 보고서에 들어가는 열두 단계 대운과 현재 구간은 포함하지 않습니다. 명반은 오픈소스 엔진이 계산하고, 해석은 명반에 실제로 있는 별과 사화만 인용합니다. 위 내용은 가상의 예시이며 경향만 설명할 뿐 어떤 결정도 대신하지 않습니다.',
};

export default function SampleDigestLang({ lang }: { lang: Lang }) {
  const built = buildChart(SAMPLE_BIRTH, lang);
  const content = generateFullReading(built.chart, built.timeNote, lang, {
    timeStatus: built.timeStatus,
    hasDST: built.hasDST,
  });

  return (
    <section className="digest" aria-labelledby={`digest-title-${lang}`}>
      <div className="digest-inner">
        <p className="eyebrow">{t(lang, 'sampleEyebrow')}</p>
        <h2 id={`digest-title-${lang}`}>{TITLE[lang]}</h2>
        <p className="lead">{content.overview}</p>
        <p className="lead">{content.personality}</p>
        {content.palaces.map((palace) => (
          <div className="digest-item" key={palace.key}>
            <h3>{palace.title}</h3>
            <p>{palace.text}</p>
          </div>
        ))}
        <p className="digest-note">{NOTE[lang]}</p>
      </div>
    </section>
  );
}
