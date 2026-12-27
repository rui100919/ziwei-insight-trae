import Link from 'next/link';
import { getLiuNianSiHua } from '@/lib/ziwei/sihua';
import type { ForecastSection } from './ForecastArticle';
type AnnualYear = 2027 | 2028 | 2029;
const YEARS: AnnualYear[] = [2027, 2028, 2029];
const TYPES = ['禄', '权', '科', '忌'] as const;
const STARS = [["紫微","ziwei"],["天机","tianji"],["太阳","taiyang"],["武曲","wuqu"],["天同","tiantong"],["廉贞","lianzhen"],["天府","tianfu"],["太阴","taiyin"],["贪狼","tanlang"],["巨门","jumen"],["天相","tianxiang"],["天梁","tianliang"],["七杀","qisha"],["破军","pojun"]] as const;
const ANNUAL: Record<AnnualYear, {stem: string; themes: string[]; notes: string[]}> = {
  "2027": {
    "stem": "丁未",
    "themes": [
      "积累与资源",
      "安稳与责任",
      "学习与方法",
      "沟通与核对"
    ],
    "notes": [
      "管理职责时先明确分工与决策权限。",
      "天机化科可关注方法整理与实际验证，不等于必然获得认可。",
      "分享经验前核对事实和重要承诺。",
      "核对收支、预算与交付条件，不凭四化判断收入。",
      "天同化权可以提醒主动安排生活节奏和责任。",
      "对规则和边界有疑问时，多做一次明确确认。",
      "整理已有资源和家庭安排，分清真实条件与预期。",
      "太阴化禄可关注积累与安全感，不代表一定获利。",
      "社交或新机会出现时，先确认自己的实际需要。",
      "巨门化忌可提醒表达清楚、减少转述，不等于一定有是非。",
      "合作时明确双方期待与责任，减少猜测。",
      "整理经验时，明确能力和责任边界。",
      "面对重要决定，先明确目的、风险和退出条件。",
      "改变现状前分清哪些需要保留、哪些需要调整。"
    ]
  },
  "2028": {
    "stem": "戊申",
    "themes": [
      "兴趣与资源",
      "积累与主动权",
      "协作与认可",
      "计划与核对"
    ],
    "notes": [
      "面对多个目标时，先确定优先级与现实资源。",
      "天机化忌可提醒减少反复推演，用小范围试验核实计划。",
      "分享观点前检查信息来源与时间安排。",
      "比较收入机会时先看成本和已有技能是否匹配。",
      "规划工作和生活时给恢复时间留出空间。",
      "涉及合作条件时先核查规则与利益边界。",
      "整理已有资源，区分必要与非必要开支。",
      "太阴化权可关注家庭、储蓄或资源管理责任，不预测买房。",
      "贪狼化禄可关注真实兴趣和新资源，不保证收入或桃花。",
      "遇到观点冲突时，区分事实和假设。",
      "关注实际协作与相互支持，不凭右弼化科判断对方行为。",
      "面对需要协助的人，明确自己可以提供的帮助。",
      "新计划先设置小规模验证和停止条件。",
      "换方向前验证新路是否有效，不只因为旧路不顺。"
    ]
  },
  "2029": {
    "stem": "己酉",
    "themes": [
      "执行与资源",
      "社交与主动权",
      "经验与认可",
      "文书与核对"
    ],
    "notes": [
      "先明确负责人、交付条件与决定权限。",
      "为计划设结束条件，核对变更和交付记录。",
      "介绍成果时用事实和实际进度说明。",
      "武曲化禄可观察技能、预算和交付，不保证收入。",
      "合理安排任务完成时间和休息。",
      "文书或流程有模糊条件时先核实再承诺。",
      "整理长期资源与账目，核对合同和实际资产。",
      "核实家庭开支和安全感的实际来源。",
      "贪狼化权可关注主动沟通与条件协商，不保证合作结果。",
      "重要说明写清双方理解，核对口头承诺与文书。",
      "明确合作分工、责任和退出条件。",
      "天梁化科可关注经验、规范和协助，不保证升职。",
      "行动前检查实际风险、时间和完成条件。",
      "改造旧计划前盘点已有成果，再决定取舍。"
    ]
  }
};
const tableStyle = { width: '100%', lineHeight: 1.8, borderCollapse: 'collapse' as const, textAlign: 'left' as const };
const cellStyle = {padding: '8px 5px', borderBottom: '1px solid rgba(185,151,91,.25)', verticalAlign: 'top' as const};
export function annualReferenceSections(year: AnnualYear): ForecastSection[] {
  const data = ANNUAL[year];
  const transforms = getLiuNianSiHua(year).transforms;
  return [
    {heading: `${year} ${data.stem}年流年四化表`, paragraphs: [], extra: <>
      <table style={tableStyle} aria-label={`${year}年四化查询表`}>
        <thead><tr>{['四化','星曜','传统参考主题'].map(x=><th key={x} scope="col" style={cellStyle}>{x}</th>)}</tr></thead>
        <tbody>{TYPES.map((type,i)=><tr key={type}><th scope="row" style={cellStyle}>化{type}</th><td style={cellStyle}>{transforms[type]}</td><td style={cellStyle}>{data.themes[i]}</td></tr>)}</tbody>
      </table>
      <p>四化是当年天干的传统标记，每个人星曜所在宫位不同。先排盘查自己的命宫主星和四化星曜所在宫位。</p>
      <Link className="btn" href={`/chart/new?lang=zh&source=liunian${year}`}>免费排盘，查询我的命宫主星</Link>
    </>},
    {heading: `${year}年命宫十四主星解读（仅供参考）`, paragraphs: [
      '先在本命盘找命宫主星。若有两颗主星，两条都可参考；若命宫没有十四主星，应结合对宫、其他宫位及完整命盘。命宫主星与流年四化是不同层次，右弼、文曲等是辅星，并非十四主星。',
      '以下是可供自我反思的传统主题，不代表同一主星的人会遇到相同事件。'
    ], extra: <dl className="guide-faq" aria-label="命宫十四主星参考">{STARS.map(([name,slug],i)=><div className="guide-faq-item" key={slug}><dt><Link href={`/guides/star/${slug}`}>{name}星</Link></dt><dd>{data.notes[i]}</dd></div>)}</dl>},
    {heading: '2027、2028、2029 年流年四化对照', paragraphs: ['不同干支年份使用不同四化，同一颗星的化象可能改变；不能只凭流年判断个人吉凶。'], extra:
      <table style={{...tableStyle,textAlign:'center'}} aria-label="三年流年四化对照"><thead><tr>{['流年','化禄','化权','化科','化忌'].map(x=><th key={x} scope="col" style={cellStyle}>{x}</th>)}</tr></thead>
      <tbody>{YEARS.map(y=>{const t=getLiuNianSiHua(y).transforms;return <tr key={y} style={y===year?{fontWeight:700}:undefined}><th scope="row" style={cellStyle}>{y===year?<span aria-current="page">{y} {ANNUAL[y].stem}</span>:<Link href={`/liunian/${y}`}>{y} {ANNUAL[y].stem}</Link>}</th>{TYPES.map(type=><td key={type} style={cellStyle}>{t[type]}</td>)}</tr>})}</tbody></table>
    },
  ];
}
