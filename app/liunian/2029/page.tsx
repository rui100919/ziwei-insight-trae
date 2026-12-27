import type { Metadata } from 'next';
import { annualReferenceSections } from '@/components/liunian/AnnualReference';
import ForecastArticle, { type ForecastFaq, type ForecastRelated, type ForecastSection } from '@/components/liunian/ForecastArticle';

const PATH = '/liunian/2029';
const TITLE = "2029 己酉年紫微斗数流年四化｜命宫主星与十二宫解读";
const DESC = "2029 己酉年紫微斗数流年四化：武曲化禄、贪狼化权、天梁化科、文曲化忌。附四化表、命宫十四主星、十二宫与免费排盘，仅供参考。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: PATH },
  openGraph: {
    type: 'article',
    url: PATH,
    siteName: 'Zi Wei Insight',
    title: TITLE,
    description: DESC,
  },
};

/** 正文按「一年气候 → 四个牵引 → 宫位对照 → 误读 → 可做的事」排列。 */
const SECTIONS: ForecastSection[] = [
  ...annualReferenceSections(2029),
  {"heading": "武曲化禄：实际技能、交付与资源", "paragraphs": ["武曲在传统紫微斗数中常与执行、财务和务实能力联系起来。化禄可作为关注已有资源和已完成交付的参考，不代表一定获利或升职。", "若武曲在财帛宫，可以核对收入、预算和交付；在官禄宫，可以观察工作职责、能力和项目进展。投资或职业决策仍需现实依据。"]},
  {"heading": "贪狼化权：兴趣、社交与主动沟通", "paragraphs": ["贪狼常被用来象征多元兴趣与社交需求，化权可参考主动安排和责任协商，不保证合作成功。", "若贪狼在交友宫，可以梳理合作分工和信息；在夫妻宫，则关注双方期待与相处边界，不预测伴侣行为。"]},
  {"heading": "天梁化科：经验、规范与认可", "paragraphs": ["天梁在传统解读中与经验、庇护和规则相关，化科可以参考认可、学习与协助。", "若天梁在官禄宫，可整理实际做过的工作和流程；在父母宫，可思考与长辈、上级沟通。化科不能保证考试或升职结果。"]},
  {"heading": "文曲化忌：文书、表达与检查细节", "paragraphs": ["文曲是辅星，与表达、文字和才艺有关，化忌可提醒检查信息与约定，不意味着必然有纠纷。", "若文曲在财帛宫，先核对报价、付款和合同；在夫妻宫，明确表达真实需求；在迁移宫，留意证件与行程。重要决定依赖事实与专业意见。"]},
  {"heading": "四化落入十二宫，如何对照？", "paragraphs": ["命宫：观察决策习惯与目标；兄弟宫：检查同辈、手足之间的职责。", "夫妻宫：从沟通与相处边界出发；子女宫：关注照顾、创作与责任。", "财帛宫：核对真实收入、支出与资源；疾厄宫：注意休息，有不适就医。", "迁移宫：核对行程、交通和居住条件；交友宫：辨别信息来源与合作责任。", "官禄宫：观察工作目标、能力和交付；田宅宫：检查住房和家庭预算。", "福德宫：关注压力与休息；父母宫：重视长辈、上级的实际沟通。不是所有宫位都被同一组四化直接影响。"]},
  {"heading": "如何查看个人2029流年？", "paragraphs": ["输入出生日期、当地出生时间和城市，核对时辰后排出本命盘。定位武曲、贪狼、天梁、文曲，再结合命宫主星、本命、大限及流年。", "本站按公历年度标识年干支，传统门派对农历新年或立春分界可能不同。若某个传统提示与现实无关，不必硬套。"]},
];

const FAQ: ForecastFaq[] = [{"question": "2029 己酉年四化是什么？", "answer": "武曲化禄、贪狼化权、天梁化科、文曲化忌。"}, {"question": "文曲化忌一定会出现合同纠纷吗？", "answer": "不是。化忌是传统参考标记，实际风险要核对具体条款、交付与专业意见。"}, {"question": "只看命宫主星能确定运势吗？", "answer": "不能。命宫主星是一层参考，需要完整命盘与实际条件，不能确定未来事件。"}];

const RELATED: ForecastRelated[] = [
  { href: '/guides/star/wuqu', name: '武曲', title: '执行与财务的主星' },
  { href: '/guides/star/tianliang', name: '天梁', title: '庇护与规矩的主星' },
  { href: '/guides/star/tanlang', name: '贪狼', title: '欲望与多才的主星' },
  { href: '/guides/palace/guanlu', name: '官禄宫', title: '工作与角色怎么读' },
];

export default function Liunian2029Page() {
  return (
    <ForecastArticle
      path={PATH}
      eyebrow="流年 · 2029 己酉"
      crumb="2029 己酉年"
      title={TITLE}
      description={DESC}
      minutes={10}
      lead={["以下内容基于传统紫微斗数，仅供参考，不是科学预测，也不构成医疗、投资、法律或人生决策建议。"]}
      sections={SECTIONS}
      faq={FAQ}
      related={RELATED}
      prevYear={{ href: '/liunian/2028', name: '2028 戊申年' }}
      share={{ href: '/share/ziwei-2029-card-v2.png', label: '保存这一年的分享图（1080×1440，可直接发社交平台）' }}
    />
  );
}