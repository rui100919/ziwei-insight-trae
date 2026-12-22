/**
 * 用本机 Edge 的已登录会话读取 Naver Search Advisor 收录/抓取数据。
 *
 * 为什么这么做：定时任务如果跑在隔离的内置浏览器里，没有 Naver 登录态，
 * 每天只会拿到登录页。这里把 Edge 真实 profile 的登录 cookie 复制到
 * ~/.local/edge-naver-profile，再用 Edge 打开对应后台页面，读到的就是你自己账号的数据。
 *
 * 用法:
 *   node scripts/naver-index-check.mjs                # 采集默认页面并打印
 *   node scripts/naver-index-check.mjs --refresh-only # 只刷新 profile 副本（Edge 登录后执行一次）
 *
 * 退出码: 0 正常；3 需要人工在 Edge 里登录 Naver；4 页面打不开
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const SITE = 'https://ziwei-insight.com';
const EDGE_DIR = path.join(os.homedir(), 'Library/Application Support/Microsoft Edge');
const PROFILE = path.join(os.homedir(), '.local/edge-naver-profile');
const PAGES = [
  ['抓取请求（요청 내역 / 수집 현황）',
    `https://searchadvisor.naver.com/console/site/request/crawl?site=${encodeURIComponent(SITE)}`],
  ['站点首页（收录概览）',
    `https://searchadvisor.naver.com/console/site/dashboard?site=${encodeURIComponent(SITE)}`],
];
const LOGGED_OUT = ['nid.naver.com', '아이디 또는 전화번호', '身份证或电话号码', '로그인'];

function copyProfile() {
  fs.mkdirSync(path.join(PROFILE, 'Default'), { recursive: true });
  for (const rel of ['Local State', 'Default/Preferences', 'Default/Cookies', 'Default/Cookies-journal']) {
    const src = path.join(EDGE_DIR, rel);
    if (!fs.existsSync(src)) continue;
    fs.copyFileSync(src, path.join(PROFILE, rel));
  }
  // 复制来的 profile 不要继承上次的会话恢复状态，避免打开一堆旧标签页
  const prefFile = path.join(PROFILE, 'Default/Preferences');
  try {
    const pref = JSON.parse(fs.readFileSync(prefFile, 'utf8'));
    pref.session = { ...(pref.session || {}), restore_on_startup: 5 };
    fs.writeFileSync(prefFile, JSON.stringify(pref));
  } catch {
    /* Preferences 不存在或不是 JSON 时忽略 */
  }
}

async function main() {
  const refreshOnly = process.argv.includes('--refresh-only');
  copyProfile();
  console.log(`[naver] 已复制 Edge 登录态 -> ${PROFILE}`);
  if (refreshOnly) return 0;

  const ctx = await chromium.launchPersistentContext(PROFILE, {
    channel: 'msedge',
    headless: true,
    viewport: { width: 1440, height: 1000 },
    locale: 'ko-KR',
    args: ['--no-first-run', '--no-default-browser-check'],
  });
  let needsLogin = false;
  const results = [];
  try {
    for (const [label, url] of PAGES) {
      const page = await ctx.newPage();
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
        await page.waitForTimeout(6000);
        const finalUrl = page.url();
        const text = (await page.evaluate(() => document.body.innerText)) || '';
        if (LOGGED_OUT.some((m) => finalUrl.includes(m) || text.includes(m))) {
          needsLogin = true;
          console.log(`[naver] ${label}: 跳转到登录页 ${finalUrl}`);
        } else {
          results.push({ label, url: finalUrl, text: text.slice(0, 6000) });
        }
      } catch (e) {
        console.log(`[naver] ${label}: 打开失败 ${String(e).slice(0, 120)}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await ctx.close();
  }

  if (needsLogin) {
    console.log('\n[naver] 结果：Naver 登录态不可用。请在 Edge 里登录 searchadvisor.naver.com，');
    console.log('        登录时勾选「保持登录状态 / 로그인 상태 유지」，然后执行：');
    console.log('        node scripts/naver-index-check.mjs --refresh-only');
    return 3;
  }
  if (!results.length) {
    console.log('\n[naver] 结果：页面全部打不开，请检查网络或 Naver 是否改版。');
    return 4;
  }
  for (const r of results) {
    console.log(`\n===== ${r.label} =====\nURL: ${r.url}\n${r.text}`);
  }
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error('[naver] 异常:', e);
    process.exit(1);
  });
