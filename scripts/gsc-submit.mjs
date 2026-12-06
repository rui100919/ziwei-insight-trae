/**
 * 用真实浏览器在 GSC 里逐个「请求编入索引」。
 *
 * 为什么不走 API：URL Inspection API 只读，提交索引这件事只有后台界面能做；
 * 而 Indexing API 仅覆盖招聘/直播类页面，普通内容页不在范围内。
 *
 * 为什么不拼深链：GSC 旧的 `inspect?resource_id=...&id=<网址>` 已失效（直接 404），
 * 现在检查结果页的 id 是会话内的不透明 token，无法预先构造。
 * 因此流程改成「进资源页 → 在顶部网址检查框输入 URL 回车 → 等结果面板」。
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
const PROPERTY_URL = `https://search.google.com/search-console?resource_id=${encodeURIComponent(RESOURCE)}&hl=zh-CN`;

/** 默认只提交「Google 尚未登记」的页面，避免浪费每天约 10 条的提交配额。 */
const DEFAULT_PATHS = ['/liunian/2026', '/liunian/2029', '/en/four-transformations', '/en/how-to-read-a-zi-wei-chart'];

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const paths = args.filter((a) => !a.startsWith('--'));
const targets = paths.length ? paths : DEFAULT_PATHS;

if (!fs.existsSync(PROFILE)) fs.mkdirSync(PROFILE, { recursive: true });

/**
 * Google 登录页会拒绝「不安全浏览器」：Playwright 默认带 --no-sandbox 与
 * --enable-automation，浏览器指纹被打上自动化标记，登录直接报「此浏览器或应用可能不安全」。
 * 去掉这两个标记并关掉 Blink 的 webdriver 特征，登录页即可正常使用。
 */
const LAUNCH = {
  headless: false,
  ignoreDefaultArgs: ['--no-sandbox', '--enable-automation'],
  args: ['--disable-blink-features=AutomationControlled'],
};

let context;
try {
  context = await chromium.launchPersistentContext(PROFILE, { ...LAUNCH, channel: 'chrome' });
} catch {
  // 没装 Chrome 时退回 Playwright 自带内核，登录一次同样有效。
  context = await chromium.launchPersistentContext(PROFILE, LAUNCH);
}

const page = context.pages()[0] || (await context.newPage());

const searchBox = () => page.locator('input[aria-label*="中的任何网址"], input[aria-label*="any URL in"]').first();

async function openProperty() {
  await page.goto(PROPERTY_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(4000);
}

async function loggedIn() {
  await openProperty();
  if (page.url().includes('accounts.google.com')) return false;
  return (await searchBox().count()) > 0;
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
    if (!page.url().includes('accounts.google.com') && (await searchBox().count()) > 0) {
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

/**
 * 单个 URL：新开标签页进资源页 → 在网址检查框输入 → 回车 → 等结果面板 → 有按钮就点。
 * 每条都开新页，是因为提交成功后的确认弹窗会盖住页面，复用同一页时下一次点不到搜索框。
 */
async function submitOne(target) {
  const tab = await context.newPage();
  try {
    await tab.goto(PROPERTY_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await tab.waitForTimeout(3500);
    return await submitOnPage(tab, target);
  } finally {
    await tab.close().catch(() => {});
  }
}

async function submitOnPage(tab, target) {
  const box = tab.locator('input[aria-label*="中的任何网址"], input[aria-label*="any URL in"]').first();
  await box.waitFor({ state: 'visible', timeout: 30000 });
  await box.click();
  await box.fill(SITE + target);
  await box.press('Enter');

  const btn = tab.getByRole('button', { name: /请求编入索引|Request indexing/i }).first();
  const indexed = tab.getByText(/网址已收录|网址在 Google 上|URL is on Google|已在 Google 上/i).first();

  // GSC 结果面板是异步拉取的，正常情况下 5–15 秒；两种终态择一即可。
  await Promise.race([
    btn.waitFor({ state: 'visible', timeout: 45000 }),
    indexed.waitFor({ state: 'visible', timeout: 45000 }),
  ]).catch(() => {});

  if (await indexed.count()) return '已收录，跳过';
  if (!(await btn.count())) return '未找到提交按钮（页面结构可能变了）';

  await btn.click();
  const done = tab.getByText(/已请求编入索引|已将网址添加到优先抓取队列|Indexing requested|已加入优先抓取队列/i).first();
  await done.waitFor({ state: 'visible', timeout: 60000 }).catch(() => {});
  return (await done.count()) ? '已提交' : '已点击，未确认';
}

const results = [];
for (const target of targets) {
  let result;
  try {
    result = await submitOne(target);
  } catch (err) {
    result = `失败：${String(err).slice(0, 60)}`;
  }
  results.push({ target, result });
  console.log(`${target} → ${result}`);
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