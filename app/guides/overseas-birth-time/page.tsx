import type { Metadata } from 'next';
import Link from 'next/link';

const PATH = '/guides/overseas-birth-time';
const TITLE = '海外出生紫微斗数排盘：新马、欧美时区与夏令时';
const DESCRIPTION = '在新加坡、马来西亚、美国、加拿大、英国或欧洲出生，紫微斗数排盘用当地钟表时间还是北京时间？用四个虚构案例说明历史时区、夏令时与真太阳时，免费在线排盘。';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: 'article', url: PATH, siteName: 'Zi Wei Insight', title: TITLE, description: DESCRIPTION, locale: 'zh_CN' },
};

const EXAMPLES = [
  { city: '新加坡', clock: '1994-08-12 13:25', offset: 'UTC+08:00', longitude: '103.85°E', solar: '12:15（午时）' },
  { city: '吉隆坡', clock: '1981-06-15 09:20', offset: 'UTC+07:30', longitude: '101.69°E', solar: '08:36（辰时）' },
  { city: '多伦多', clock: '2004-07-15 13:10', offset: 'UTC−04:00', longitude: '79.38°W', solar: '11:46（午时）' },
  { city: '伦敦', clock: '2004-07-15 13:10', offset: 'UTC+01:00', longitude: '0.13°W', solar: '12:03（午时）' },
] as const;

const FAQ = [
  {
    question: '在海外出生，紫微斗数排盘要先换成北京时间吗？',
    answer: '用本站时不需要。填写出生记录上的当地日期、当地钟表时间和出生城市，系统按出生那一刻的历史时区转换，再计算真太阳时。提前转换北京时间又选择海外城市，会造成重复换算。',
  },
  {
    question: '遇到英国、加拿大或美国夏令时，要自己减一小时吗？',
    answer: '若你填的是当年当地钟表显示的时间，不要自行扣减。系统使用出生时区在当时生效的 UTC 偏移，包括夏令时。如果原始时间曾被人工换算，请先恢复当地原始读数。美国、加拿大与欧洲各地规则不同，选择实际城市很重要。',
  },
  {
    question: '只知道大致出生时间，还能排盘吗？',
    answer: '可勾选「出生时间不确定」，比较十二个候选时段，并选用已知出生线索或生活事件缩小范围。它不能确定精确的出生时刻；选定合理时辰之后再生成解读。',
  },
  {
    question: '为什么不同网站的命盘不一样？',
    answer: '先核对输入是不是同一当地钟表时间、同一出生城市和时区，以及是否使用真太阳时、是否重复扣除夏令时。各流派的时辰与换日规则有差异，先核对口径，而不是认为一个结果必然错或作预言。',
  },
];

export default function OverseasBirthTimeGuide() {
  return (
    <article className="guide" lang="zh-CN">
      <div className="guide-inner">
        <nav className="guide-crumb" aria-label="面包屑导航">
          <Link href="/">首页</Link><span aria-hidden="true">/</span>
          <Link href="/guides">命理笔记</Link><span aria-hidden="true">/</span>
          <span className="current">海外出生时间</span>
        </nav>
        <p className="eyebrow">海外排盘指南</p>
        <h1>{TITLE}</h1>
        <div className="guide-meta"><span>新加坡 · 马来西亚 · 欧美</span><span>免费排盘 · 不用注册</span></div>
        <p className="guide-lead">
          人在海外出生，紫微斗数要填北京时间还是当地时间？本站用出生记录上的当地日期、钟表时间和实际城市排盘，不用自己换算时差或夏令时。
        </p>
        <div className="guide-screen-cta">
          <Link className="btn" href="/chart/new?lang=zh">免费排出我的命盘<span className="arw" aria-hidden="true">→</span></Link>
          <Link className="btn-ghost" href="/read-chart-screenshot?lang=zh">已有命盘？选图免费解盘</Link>
        </div>
        <p className="guide-lead">
          已经有写着「<span lang="zh-Hant">紫微斗數命盤</span>」的截图？可在浏览器选图、圈出命宫，工具尝试识别简体、繁体或英文拼音星名；请核对或手动选定主星，再看单星的白话释义。图片不上传，也不是自动解读整张盘。
        </p>
        <section className="guide-section">
          <h2>不同地区出生，怎么填时间？</h2>
          <p><strong>新加坡、马来西亚：</strong>尤其是1982年前出生，历史时区可能不同；使用出生记录上的当地时间，选择实际出生城市。</p>
          <p><strong>美国、加拿大：</strong>同一个国家也有多个时区；填写当年当地的原始时间，而不是现在的时区偏移。</p>
          <p><strong>英国、欧洲：</strong>夏令时不需要手动减一小时。出生地是伦敦、巴黎还是柏林，按实际城市选择。</p>
        </section>
        <section className="guide-section">
          <h2>为什么不用转换北京时间？</h2>
          <p><strong>当地钟表时间：</strong>以出生记录或家人记得的当地日期、时间为准。日期也不要先换成北京日期。</p>
          <p><strong>历史时区与夏令时：</strong>同一座城市在不同时代可能用不同偏移。例如新加坡和马来西亚半岛在1982年统一调整到 UTC+08:00；更早的出生日期可能使用 UTC+07:30。纽约、多伦多与伦敦夏季也可能和冬季不同。</p>
          <p><strong>真太阳时：</strong>本站使用出生那一刻的 IANA 时区实际偏移，按城市经度与均时差校正。不要再加减一小时。有些排盘流派使用当地钟表时，有些采用真太阳时；两种口径应先核对，尤其靠近时辰交界时。</p>
        </section>
        <section className="guide-section">
          <h2>四个排盘算例：同一钟表时间，时辰可能不同</h2>
          <p>以下示例由本站真太阳时引擎本地计算，使用城市代表经度，时分取近似值。用于说明时间换算，不是实际用户资料或命理解读。</p>
          <div className="guide-grid">
            {EXAMPLES.map((example) => (
              <div className="guide-card" key={example.city}>
                <span className="body">
                  <span className="nm">{example.city} · {example.clock}</span>
                  <span className="tt">当年偏移：{example.offset}；经度：{example.longitude}</span>
                  <span className="tt">当地真太阳时约 {example.solar}</span>
                </span>
              </div>
            ))}
          </div>
          <p>多伦多和伦敦的示例使用相同的当地钟表时间，但适用不同的时区和经度；吉隆坡的1981年示例体现历史时区。别将今天的 UTC 偏移直接套用到过去。</p>
        </section>
        <section className="guide-faq" aria-labelledby="overseas-faq-title">
          <h2 id="overseas-faq-title">常见问题</h2>
          <dl>
            {FAQ.map((item) => <div className="guide-faq-item" key={item.question}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}
          </dl>
        </section>
        <section className="guide-section">
          <h2>时区资料与方法</h2>
          <p>历史时区参考：<a href="https://biblioasia.nlb.gov.sg/all-sections/vol-21-issue-3-oct-dec-2025-singapore-time-zones/">新加坡国家图书馆：新加坡时区的历史变迁</a>；<a href="https://github.com/eggert/tz/blob/main/asia">IANA 时区数据库亚洲规则</a>。均时差公式参考 <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">NOAA 太阳位置计算公式</a>。</p>
        </section>
        <p className="digest-note">时辰候选和命盘属于传统文化的自我探索，不是确认个人历史的测量方法，也不构成医疗、法律或财务建议。</p>
        <div className="guide-cta">
          <div><p className="eyebrow">下一步</p><h2>用出生地的当地时间，试排自己的盘</h2><p>无需注册即可排盘并体验基础解读；已经有命盘的访客也可以免费选图读命宫主星。</p></div>
          <Link className="btn" href="/chart/new?lang=zh">现在免费排盘<span className="arw" aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}
