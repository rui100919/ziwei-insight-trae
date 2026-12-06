/**
 * 页面渲染巡检：用真实 chromium 打开公开页，核对「用户实际看到的东西」是否正常。
 *
 * 存在的理由：curl 只能证明返回了 200，证明不了正文还在。历史上出现过
 * 动态路由参数没 await 导致线上 404 的情况——状态码没变，内容却空了。
 * 这个脚本查四件事：H1 是否存在、正文规模是否达标、结构化数据是否还在、
 * canonical 是否自指。任何一项不达标就退出码非 0，供定时任务报警。
 *
 * 只访问公开页，不登录、不写任何数据。
 */
import { chromium } from 'playwright';

const SITE = process.env.SITE_URL || 'https://ziwei-insight.com';

/** 每页的期望值：minChars 是正文可见字符下限（按实测基线留三成余量），ld 是 JSON-LD 区块数下限。 */
const PAGES = [
  { path: '/', minChars: 700, ld: 1, canonical: false },
  { path: '/guides', minChars: 800, ld: 1 },
  { path: '/full-preview', minChars: 1700, ld: 1 },
  { path: '/liunian/2026', minChars: 2000, ld: 2 },
  { path: '/liunian/2027', minChars: 2200, ld: 2 },
  { path: '/liunian/2028', minChars: 2000, ld: 2 },
  { path: '/liunian/2029', minChars: 2000, ld: 2 },
  { path: '/en', minChars: 1400, ld: 2 },
  { path: '/en/what-is-zi-wei-dou-shu', minChars: 4800, ld: 2 },
  { path: '/en/free-zi-wei-chart', minChars: 2600, ld: 2 },
  { path: '/en/twelve-palaces', minChars: 3000, ld: 2 },
  { path: '/en/four-transformations', minChars: 2700, ld: 2 },
  { path: '/en/how-to-read-a-zi-wei-chart', minChars: 2000, ld: 2 },
  { path: '/en/zi-wei-vs-bazi', minChars: 2300, ld: 2 },
  { path: '/en/2027-zi-wei-forecast', minChars: 2700, ld: 2 },
];

const browser = await chromium.launch();
const rows = [];
let failures = 0;

for (const page of PAGES) {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    const res = await tab.goto(`${SITE}${page.path}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const status = res ? res.status() : 0;
    const data = await tab.evaluate(() => {
      const body = document.body ? document.body.innerText : '';
      return {
        h1: document.querySelector('h1')?.textContent?.trim() || '',
        chars: body.replace(/\s/g, '').length,
        ld: document.querySelectorAll('script[type="application/ld+json"]').length,
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        noindex: (document.querySelector('meta[name="robots"]')?.getAttribute('content') || '').includes('noindex'),
      };
    });

    const problems = [];
    if (status !== 200) problems.push(`状态 ${status}`);
    if (!data.h1) problems.push('缺 H1');
    if (data.chars < page.minChars) problems.push(`正文仅 ${data.chars} 字`);
    if (data.ld < page.ld) problems.push(`JSON-LD ${data.ld} 组`);
    if (
      page.canonical !== false &&
      !data.canonical.endsWith(page.path) &&
      !(page.path === '/' && data.canonical.endsWith('/'))
    ) {
      problems.push(`canonical 指向 ${data.canonical.replace(SITE, '')}`);
    }
    if (data.noindex) problems.push('意外 noindex');

    if (problems.length) failures += 1;
    rows.push({ path: page.path, status, chars: data.chars, ld: data.ld, problems });
  } catch (err) {
    failures += 1;
    rows.push({ path: page.path, status: 0, chars: 0, ld: 0, problems: [`打开失败 ${String(err).slice(0, 60)}`] });
  } finally {
    await tab.close();
  }
}

await browser.close();

console.log('### 页面渲染巡检（真实浏览器）\n');
console.log('| 路径 | 状态 | 正文字数 | JSON-LD | 结果 |');
console.log('| --- | --- | --- | --- | --- |');
for (const row of rows) {
  console.log(
    `| ${row.path} | ${row.status} | ${row.chars} | ${row.ld} | ${row.problems.length ? `⚠️ ${row.problems.join('；')}` : 'OK'} |`,
  );
}

if (failures > 0) {
  console.log(`\n[ALERT] ${failures} 个页面渲染异常，用户看到的页面可能已经坏了。`);
  process.exitCode = 1;
} else {
  console.log(`\n全部 ${rows.length} 个页面渲染正常。`);
}