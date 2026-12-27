import Link from 'next/link';
import type { Metadata } from 'next';
import ForecastArticle, { type ForecastFaq, type ForecastRelated, type ForecastSection } from '@/components/liunian/ForecastArticle';

const PATH = '/liunian/2027';
const TITLE = "2027 丁未年流年四化｜紫微斗数十二宫解读";
const DESC = "2027 丁未年紫微斗数流年四化查询：太阴化禄、天同化权、天机化科、巨门化忌。附十二宫参考含义、免费排盘与常见问题，仅供文化参考。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: PATH },
  openGraph: { type: 'article', url: PATH, siteName: 'Zi Wei Insight', title: TITLE, description: DESC },
};

const SECTIONS: ForecastSection[] = [
  {heading: "2027 丁未年流年四化是哪四颗星？", paragraphs: ["按本站采用的传统四化表，丁年为太阴化禄、天同化权、天机化科、巨门化忌（禄、权、科、忌顺序）。2027 年的年干为丁，因此使用这一组。", "禄、权、科、忌分别是传统解盘中的资源、主动权、认可与牵挂等象征，不是给全年打一个吉凶分数。"], extra: (<>
<table style={{width:'100%', textAlign:'left', lineHeight:1.8}}>
<caption>2027 丁未年四化查询表</caption>
<thead><tr><th scope="col">四化</th><th scope="col">星曜</th><th scope="col">传统参考含义</th></tr></thead>
<tbody>
<tr><th scope="row">化禄</th><td>太阴</td><td>积累、资源与安全感</td></tr>
<tr><th scope="row">化权</th><td>天同</td><td>主动安排节奏与责任</td></tr>
<tr><th scope="row">化科</th><td>天机</td><td>方法、表达与认可</td></tr>
<tr><th scope="row">化忌</th><td>巨门</td><td>沟通、歧义与反复核对</td></tr>
</tbody></table>
<p>先找自己的四颗星在哪些宫位，再阅读下面的例子。</p>
<Link href="/chart/new?lang=zh&source=liunian2027" className="btn">免费排盘，查我的四化星曜</Link>
</>)},
  {heading: "太阴化禄：积累、收入与安全感", paragraphs: ["传统上太阴常与积累、稳定资源和内在感受联系在一起。化禄可作为检查已有资源是否被充分使用的提示，并不代表一定进财或买房。", "如果太阴在财帛宫，可以对照固定收入、储蓄和支出；如果在田宅宫，则可以思考居住安排与家庭预算。也可以检查自己是否囤了很多计划，却没有实际开始。"]},
  {heading: "天同化权：安逸和责任如何平衡", paragraphs: ["天同在传统解读中与安稳、享受、相处有关，化权可以读作主动调整生活节奏、厘清责任。", "例如天同在官禄宫，先想一想工作中是否能合理安排任务；在夫妻宫则可讨论时间分配和家务安排。不能仅凭这一颗星判断升职或感情结果。"]},
  {heading: "天机化科：方法与沟通更容易被看见", paragraphs: ["天机常被用来象征思考、学习、方法和变动，化科与表达、名声、认可有关。实际参考时，不妨把经验整理为清单、作品或可复述的方法。", "如天机在官禄宫，可以整理手里的工作经验；在命宫，可以观察自己如何学习和做决定。化科不能保证考试、升职或签约成功。"]},
  {heading: "巨门化忌：说清楚比猜测更重要", paragraphs: ["巨门传统上与表达、辩论、信息有关，化忌可被理解为需要多核对的主题，不等于一定会发生口舌是非。", "巨门在财帛宫时，可以提醒自己核对报价、付款条件与合同；在夫妻宫时，可以把分歧说具体，不用猜测对方的想法。若涉及医疗、合同或投资，应依据现实证据和专业建议。"]},
  {heading: "四化落入十二宫，怎么对照？", paragraphs: ["命宫：观察自己的习惯、判断与行动方式；兄弟宫：关注同辈、手足与协作边界。", "夫妻宫：从共同计划、沟通方式和现实相处出发；子女宫：关注教育、照顾、创作与责任。", "财帛宫：检查收入来源、预算和风险，而不是猜测收益；疾厄宫：保留规律休息与健康管理的意识，有不适就医。", "迁移宫：核对外出、异地发展与实际条件；交友宫：观察合作的分工和信息是否可靠。", "官禄宫：对照工作目标、能力与计划；田宅宫：检查居住和家庭资源的实际安排。", "福德宫：观察休息、压力与兴趣；父母宫：关注与长辈、上级及制度的沟通。", "十二宫只是不同生活领域的传统分类。重点不是每个宫都套用一句运势，而是先确定四化星曜在自己的盘中落入哪里。"]},
  {heading: "怎样看自己的2027流年命盘？", paragraphs: ["第一步：输入出生日期、当地出生时间与城市，免费排出本命盘。核对出生时间和时辰，尤其是海外出生者。", "第二步：在命盘中找到太阴、天同、天机、巨门，记录各自所在的宫位；同时看本命、大限与流年，不只看一个标记。", "第三步：结合实际发生的事选择一两个可以检查的问题。不要把通用年运当作对个人未来的确定结论。"]},
  {heading: "丁未年的年份边界与常见误读", paragraphs: ["这里按站内年度页面的公历年标识讨论丁未年；传统门派在农历新年或立春等交界处可能采用不同规则，具体命盘仍以实际排盘口径为准。", "巨门化忌不等于全盘凶；太阴化禄不等于自动赚钱。即使是同年出生、同一流年，出生时辰与星曜宫位不同，传统解读也不会完全一样。", "如果想对照前后年份，2026 丙午年与2028 戊申年的年干四化并不相同。"], extra: (<p><Link href="/liunian/2026">2026 丙午年</Link> · <Link href="/liunian/2028">2028 戊申年流年四化</Link></p>)},
];

const FAQ: ForecastFaq[] = [{"question": "2027 丁未年四化是什么？", "answer": "太阴化禄、天同化权、天机化科、巨门化忌，按本站采用的传统四化表。"}, {"question": "2027 巨门化忌一定不好吗？", "answer": "不是。化忌只是一种传统解读标记，可用于提醒沟通和核对，不能预测一定发生争吵或损失。"}, {"question": "2027 紫微斗数流年只看生肖可以吗？", "answer": "不宜只用生肖或出生年份判断个人情况；传统解盘还会结合出生时间、星曜宫位、本命、大限和流年。"}, {"question": "在哪里查自己的2027流年四化？", "answer": "可使用本站免费排盘，再定位太阴、天同、天机、巨门所在宫位。解读仅供文化参考。"}];

const RELATED: ForecastRelated[] = [
  { href: '/guides/palace/ming', name: '命宫', title: '命宫在看什么，怎么读' },
  { href: '/guides/palace/guanlu', name: '官禄宫', title: '工作与角色怎么读' },
  { href: '/guides/palace/caibo', name: '财帛宫', title: '钱怎么来、怎么花' },
  { href: '/guides/star/taiyin', name: '太阴', title: '柔性与积累的主星' },
];

export default function Liunian2027Page() {
  return (
    <ForecastArticle
      path={PATH}
      eyebrow="流年 · 2027 丁未"
      crumb="2027 丁未年"
      title={TITLE}
      description={DESC}
      minutes={10}
      lead={["想查2027年是什么流年、四化是哪四颗星？这里先给出答案，再解释四化在不同宫位如何作为参考。", "以下是传统紫微斗数的文化解读，仅供参考和自我探索，不是科学预测，不构成医疗、投资、法律或人生决策建议。"]}
      sections={SECTIONS}
      faq={FAQ}
      related={RELATED}
      prevYear={{ href: '/liunian/2026', name: '2026 丙午年' }}
      nextYear={{ href: '/liunian/2028', name: '2028 戊申年' }}
      share={{ href: '/share/ziwei-2027-card-v2.png', label: '保存这一年的分享图（1080×1440，可直接发社交平台）' }}
    />
  );
}