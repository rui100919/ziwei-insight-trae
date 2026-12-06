/**
 * 用真实浏览器在 GSC 里逐个「请求编入索引」。
 *
 * 为什么不走 API：URL Inspection API 只读，提交索引这件事只有后台界面能做；
 * 而 Indexing API 仅覆盖招聘/直播类页面，普通内容页不在范围内。
 *
 * 登录态怎么处理：用一个独立的浏览器用户目录（默认 ~/.ziwei-gsc-profile），
 * 首次运行时手动登录一次 Google，之后脚本复用该目录的会话。
 * 不导出 cookie、不写任何凭据到仓库，也不打印账号信息。
 *
 * 用法：
 *   node scripts/gsc-submit.mjs                 # 提交内置的默认列表
 *   node scripts/gsc-submit.mjs /en /guides     # 只提交指定路径
 *   node scripts/gsc-submit.mjs --check         # 只检查登录态，不提交
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SITE = (process.env.SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');
const RESOURCE = process.env.GSC_RESOURCE || 'sc-domain:ziwei-insight.com';
const PROFILE = process.env.GSC_PROFILE_DIR || path.join(os.homedir(), '.ziwei-gsc-profile');

/** 默认只提交「Google 尚未登记」的页面，避免浪费每天约 10 条的提交配额。 */
const DEFAULT_PATHS = ['/liunian/2026', '/liunian/2029', '/en/four-transformations', '/en/how-to-read-a-zi-wei-chart'];

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const paths = args.filter((a) => !a.startsWith('--'));
const targets = paths.length ? paths : DEFAULT_PATHS;

if (!fs.existsSync(PROFILE)) fs.mkdirSync(PROFILE, { recursive: true });

let context;
try {
  context = await chromium.launchPersistentContext(PROFILE, { headless: false, channel: 'chrome' });
} catch {
  // 没装 Chrome 时退回 Playwright 自带内核，登录一次同样有效。
  context = await chromium.launchPersistentContext(PROFILE, { headless: false });
}

const page = context.pages()[0] || (await context.newPage());
const inspectUrl = (target) =>
  `https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent(RESOURCE)}&id=${encodeURIComponent(SITE + target)}`;

async function loggedIn() {
  await page.goto(inspectUrl(targets[0]), { waitUntil: 'domcontentloaded', timeout: 45000 });
  // 登录墙会跳到 accounts.google.com，或页面出现「登录」按钮。
  if (page.url().includes('accounts.google.com')) return false;
  const signIn = page.getByRole('link', { name: /登录|Sign in/i });
  if (await signIn.count()) return false;
  return true;
}

if (!(await loggedIn())) {
  if (checkOnly) {
    console.error('未登录。先运行一次 `npm run gsc:submit` 打开窗口登录。');
    await context.close();
    process.exit(2);
  }
  // 不直接退出：窗口留着让人登录，登录成功后自动继续，避免「刚打开就关掉」。
  console.log('需要登录：请在弹出的浏览器窗口里登录 Google 账号，登录后会自动继续（最多等 10 分钟）……');
  const deadline = Date.now() + 10 * 60 * 1000;
  let ok = false;
  while (Date.now() < deadline) {
    await page.waitForTimeout(3000);
    const signIn = page.getByRole('link', { name: /登录|Sign in/i });
    if (!page.url().includes('accounts.google.com') && !(await signIn.count())) {
      ok = true;
      break;
    }
  }
  if (!ok) {
    console.error('等待登录超时，退出。登录态会保存在：' + PROFILE);
    await context.close();
    process.exit(2);
  }
  console.log('已登录，开始提交。\n');
}

if (checkOnly) {
  console.log('登录态有效，可以提交。');
  await context.close();
  process.exit(0);
}

const results = [];
for (const target of targets) {
  const row = { target, result: '' };
  try {
    await page.goto(inspectUrl(target), { waitUntil: 'domcontentloaded', timeout: 45000 });
    // GSC 是异步渲染，等「请求编入索引」按钮出现；已收录的页面不会有这个按钮。
    const requestBtn = page.getByRole('button', { name: /请求编入索引|Request indexing/i });
    const already = page.getByText(/网址已收录|URL is on Google|已编入索引/i);
    await Promise.race([
      requestBtn.first().waitFor({ state: 'visible', timeout: 40000 }),
      already.first().waitFor({ state: 'visible', timeout: 40000 }),
    ]).catch(() => {});

    if (await requestBtn.count()) {
      await requestBtn.first().click();
      // 提交后页面会出现进度提示，等它结束再判断结果。
      const done = page.getByText(/已请求编入索引|Indexing requested|已加入优先抓取队列/i);
      await done.first().waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
      row.result = (await done.count()) ? '已提交' : '已点击，未确认';
    } else if (await already.count()) {
      row.result = '已收录，跳过';
    } else {
      row.result = '未找到提交按钮（页面结构可能变了）';
    }
  } catch (err) {
    row.result = `失败：${String(err).slice(0, 60)}`;
  }
  results.push(row);
  console.log(`${target} → ${row.result}`);
}

await context.close();

console.log('\n| URL | 结果 |');
console.log('| --- | --- |');
for (const r of results) console.log(`| \`${r.target}\` | ${r.result} |`);

const failed = results.filter((r) => r.result.startsWith('失败') || r.result.includes('未找到')).length;
if (failed) {
  console.error(`\n[ALERT] ${failed} 条未成功，注意每天提交配额约 10 条，别连续重试。`);
  process.exitCode = 1;
}