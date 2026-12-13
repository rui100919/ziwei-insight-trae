import assert from 'node:assert/strict';
import test from 'node:test';
import { buildChart, type ChartInput } from '../lib/engine';
import { buildContent, buildPreview } from '../lib/synastry/content';
import { buildSelfPattern } from '../lib/synastry/self';
import { bandOf, scoreSynastry, WEIGHTS } from '../lib/synastry/scoring';
import { branchRelation, inSanFang } from '../lib/synastry/rules';

/** 合盘规则层验收：确定性、对称性、边界与文案安全。 */

const A: ChartInput = {
  birthDate: '1990-05-17',
  birthTime: '14:30',
  timeKnown: true,
  birthPlace: 'Kuala Lumpur',
  timezone: 'Asia/Kuala_Lumpur',
  longitude: 101.69,
  gender: 'female',
};

const B: ChartInput = {
  birthDate: '1988-11-03',
  birthTime: '08:10',
  timeKnown: true,
  birthPlace: 'London',
  timezone: 'Europe/London',
  longitude: -0.13,
  gender: 'male',
};

const chartA = buildChart(A, 'en').chart;
const chartB = buildChart(B, 'en').chart;

test('同一对输入多次计分结果完全一致', () => {
  const first = scoreSynastry(chartA, chartB);
  for (let i = 0; i < 9; i += 1) {
    assert.deepEqual(scoreSynastry(chartA, chartB), first);
  }
});

test('交换 A/B 后总分与各维不变', () => {
  const ab = scoreSynastry(chartA, chartB);
  const ba = scoreSynastry(chartB, chartA);
  assert.equal(ab.overall, ba.overall);
  assert.deepEqual(ab.dims, ba.dims);
});

test('五维权重之和为 1，分数在 0-100 内', () => {
  const total = Object.values(WEIGHTS).reduce((s, w) => s + w, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
  const scores = scoreSynastry(chartA, chartB);
  for (const dim of Object.values(scores.dims)) {
    assert.ok(dim.score >= 0 && dim.score <= 100, `score out of range: ${dim.score}`);
  }
  assert.ok(scores.overall >= 0 && scores.overall <= 100);
});

test('地支关系覆盖全部 144 种组合且对称', () => {
  const allowed = new Set(['same', 'he', 'sanhe', 'chong', 'none']);
  for (let a = 0; a < 12; a += 1) {
    for (let b = 0; b < 12; b += 1) {
      const ab = branchRelation(a, b);
      const ba = branchRelation(b, a);
      assert.ok(allowed.has(ab.key), `unexpected key ${ab.key}`);
      assert.equal(ab.key, ba.key, `asymmetric relation ${a}-${b}`);
      assert.equal(ab.score, ba.score);
    }
  }
});

test('三方四正包含本宫与对宫', () => {
  for (let b = 0; b < 12; b += 1) {
    assert.ok(inSanFang(b, b));
    assert.ok(inSanFang(b, (b + 6) % 12));
    assert.ok(!inSanFang(b, (b + 1) % 12) || b % 4 === (b + 1) % 4);
  }
});

test('区间边界映射正确', () => {
  assert.equal(bandOf(100), 'excellent');
  assert.equal(bandOf(85), 'excellent');
  assert.equal(bandOf(84), 'good');
  assert.equal(bandOf(70), 'good');
  assert.equal(bandOf(69), 'workable');
  assert.equal(bandOf(55), 'workable');
  assert.equal(bandOf(54), 'challenging');
  assert.equal(bandOf(40), 'challenging');
  assert.equal(bandOf(39), 'tense');
  assert.equal(bandOf(0), 'tense');
});

test('文案不出现断言式表达', () => {
  const banned = [
    '注定', '必离', '必婚', '克夫', '克妻', '生离', '死别', 'doomed', 'destined to',
    'divorce', 'divorcio', 'Scheidung', '離婚', '이혼', '이별',
  ];
  const scores = scoreSynastry(chartA, chartB);
  for (const lang of ['zh', 'en', 'es', 'fr', 'de', 'ja', 'ko']) {
    const content = buildContent(scores, lang);
    const text = [
      content.summary,
      content.bandLabel,
      ...content.dims.map((d) => `${d.heading}${d.body}`),
      ...content.advice,
      content.disclaimer,
    ].join('|');
    for (const word of banned) {
      assert.ok(!text.includes(word), `banned wording: ${word}`);
    }
    for (const dim of content.dims) {
      assert.ok(dim.body.length > 0, `empty body for ${dim.key}`);
    }
  }
});

test('对外输出不暴露任何分数', () => {
  const scores = scoreSynastry(chartA, chartB);
  const preview = buildPreview(scores, 'en') as Record<string, unknown>;
  assert.equal('score' in preview, false);
  assert.equal('overall' in preview, false);
  assert.equal('band' in preview, false);
  assert.equal('score' in (preview.oneDimension as Record<string, unknown>), false);

  for (const lang of ['zh', 'en']) {
    const content = buildContent(scores, lang) as unknown as Record<string, unknown>;
    assert.equal('overall' in content, false);
    for (const dim of content.dims as Record<string, unknown>[]) {
      assert.equal('score' in dim, false);
    }
  }
});

test('预览不包含完整报告维度明细', () => {
  const scores = scoreSynastry(chartA, chartB);
  const preview = buildPreview(scores, 'en') as Record<string, unknown>;
  assert.equal('dims' in preview, false);
  assert.ok(preview.oneDimension);
  assert.ok(Array.isArray(preview.advice));
  assert.ok((preview.advice as string[]).length <= 2);
});

test('除信息不完整外，各维不得回退到 unknown 文案', () => {
  const scores = scoreSynastry(chartA, chartB);
  for (const lang of ['zh', 'en']) {
    const content = buildContent(scores, lang);
    for (const dim of content.dims) {
      const note = scores.dims[dim.key].note;
      if (note !== 'unknown') {
        assert.ok(
          !dim.body.includes('信息不完整') && !dim.body.includes('incomplete'),
          `${dim.key} fell back to unknown copy for note ${note}`,
        );
      }
    }
  }
});

test('单人关系模式：确定性、无断言、含期待模板说明', () => {
  const banned = ['注定', '必离', '克夫', '克妻', 'doomed', 'destined'];
  const zh = buildSelfPattern(chartA, 'zh');
  const en = buildSelfPattern(chartA, 'en');
  assert.deepEqual(buildSelfPattern(chartA, 'zh'), zh);
  for (const section of [zh.attraction, zh.invest, zh.drain, zh.partnerView]) {
    assert.ok(section.length > 0);
  }
  assert.ok(zh.partnerView.includes('期待模板'));
  assert.ok(en.partnerView.includes('expectation template'));
  for (const text of [zh.attraction, zh.invest, zh.drain, zh.partnerView, en.attraction, en.partnerView]) {
    for (const word of banned) assert.ok(!text.includes(word), `banned wording: ${word}`);
  }
});

test('英文「吸引」句语法：定语只接形容词短语，不出现 who is / 动词谓语', () => {
  const en = buildSelfPattern(chartA, 'en');
  assert.ok(en.attraction.startsWith('You are drawn to people who are '));
  assert.ok(!en.attraction.includes(' who is '));
  assert.ok(!en.attraction.includes(' who are avoids'));
  // 单数主语接复数 be 动词是上一版的语法错误，逐条兜住
  for (const verb of ['avoids', 'makes', 'wants', 'smooths', 'leaves', 'gives', 'needs to be']) {
    assert.ok(!en.attraction.includes(` ${verb} `), `verb leaked into adjective list: ${verb}`);
  }
});

test('七语种均有本地化正文，不静默回退英文', () => {
  const scores = scoreSynastry(chartA, chartB);
  const en = buildContent(scores, 'en');
  for (const lang of ['es', 'fr', 'de', 'ja', 'ko']) {
    const c = buildContent(scores, lang);
    assert.notEqual(c.summary, en.summary, `${lang} summary fell back to English`);
    assert.notEqual(c.bandLabel, en.bandLabel, `${lang} bandLabel fell back to English`);
    assert.notEqual(c.disclaimer, en.disclaimer, `${lang} disclaimer fell back to English`);
    assert.equal(c.dims.length, en.dims.length);
    c.dims.forEach((dim, i) => {
      assert.notEqual(dim.body, en.dims[i].body, `${lang} ${dim.key} fell back to English`);
      assert.notEqual(dim.heading, en.dims[i].heading, `${lang} ${dim.key} heading fell back to English`);
    });
    c.advice.forEach((line, i) => assert.notEqual(line, en.advice[i], `${lang} advice ${i} fell back to English`));
  }
});

test('非法语言回退英文，绝不返回空串', () => {
  const scores = scoreSynastry(chartA, chartB);
  assert.deepEqual(buildContent(scores, 'xx'), buildContent(scores, 'en'));
  assert.deepEqual(buildPreview(scores, ''), buildPreview(scores, 'en'));
});

test('单人模式七语种均可用，占位符已替换', () => {
  const zh = buildSelfPattern(chartA, 'zh');
  for (const lang of ['en', 'es', 'fr', 'de', 'ja', 'ko']) {
    const p = buildSelfPattern(chartA, lang);
    for (const [key, value] of Object.entries(p)) {
      assert.ok(value.length > 0, `${lang} ${key} is empty`);
      assert.ok(!value.includes('{traits}'), `${lang} ${key} kept the placeholder`);
    }
    assert.notEqual(p.attraction, zh.attraction, `${lang} attraction fell back`);
    assert.notEqual(p.partnerView, zh.partnerView, `${lang} partnerView fell back`);
  }
});

test('时辰未知时计分不报错', () => {
  const unknown = buildChart({ ...B, timeKnown: false }, 'en').chart;
  const scores = scoreSynastry(chartA, unknown);
  assert.ok(scores.overall >= 0 && scores.overall <= 100);
});