import { buildChart } from '@/lib/engine';
import { generateFullReading } from '@/lib/full-report';
import { SAMPLE_BIRTH } from '@/lib/sample-birth';

/**
 * 韩语样品页的服务端样例解读。
 *
 * 中文页的样例是手写文案（lib/sample-report.ts），韩语页不再手写一份需要长期维护的译文：
 * 直接用引擎排出同一张虚构命盘，再用既有的韩语报告模板生成正文。
 * 好处是术语与站内其它韩语页面完全一致，且爬虫能在服务端渲染的 HTML 里读到真实的韩语长文。
 */
export default function SampleDigestKo() {
  const built = buildChart(SAMPLE_BIRTH, 'ko');
  const content = generateFullReading(built.chart, built.timeNote, 'ko', {
    timeStatus: built.timeStatus,
    hasDST: built.hasDST,
  });

  return (
    <section className="digest" aria-labelledby="digest-title-ko">
      <div className="digest-inner">
        <p className="eyebrow">예시 해석 · 발췌</p>
        <h2 id="digest-title-ko">가상의 명반 하나로 열두 궁을 읽는 법</h2>
        <p className="lead">{content.overview}</p>
        <p className="lead">{content.personality}</p>
        {content.palaces.map((palace) => (
          <div className="digest-item" key={palace.key}>
            <h3>{palace.title}</h3>
            <p>{palace.text}</p>
          </div>
        ))}
        <p className="digest-note">
          이 예시는 해석의 문장과 밀도만 보여 드리며, 전체 보고서에 들어가는 열두 단계 대운과 현재 구간은 포함하지 않습니다.
          명반은 오픈소스 엔진이 계산하고, 해석은 명반에 실제로 있는 별과 사화만 인용합니다. 위 내용은 가상의 예시이며
          경향만 설명할 뿐 어떤 결정도 대신하지 않습니다.
        </p>
      </div>
    </section>
  );
}