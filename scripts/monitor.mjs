#!/usr/bin/env node
/**
 * GSC + Plausible 数据体检脚本（零依赖）。
 *
 * 为什么要有它：Google Search Console 与 Plausible 都没有「阈值告警」，
 * 只能主动拉数据自己判断。这个脚本每次输出一份 Markdown 周报，
 * 并把需要人管的问题打成 [ALERT] / [WARN]，其余只列数字。
 *
 * 凭据（写在 .env.local，已被 .gitignore 排除）：
 *   PLAUSIBLE_API_KEY        Plausible → Settings → API keys 生成
 *   PLAUSIBLE_SITE_ID        默认取 NEXT_PUBLIC_PLAUSIBLE_DOMAIN
 *   GSC_SERVICE_ACCOUNT_FILE 服务账号 JSON 的本地路径
 *   GSC_SITE                 默认 sc-domain:ziwei-insight.com
 *
 * 用法：npm run monitor
 */

import fs from 'node:fs';
import crypto from 'node:crypto';

const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');
const GSC_API = 'https://searchconsole.googleapis.com/webmasters/v3';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

/** 读取 .env.local / .env；真实环境变量优先。 */
function loadEnv() {
  const fromFile = {};
  for (const file of ['.env.local', '.env']) {
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && m[2] !== '') fromFile[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return { ...fromFile, ...process.env };
}

const env = loadEnv();
const PLAUSIBLE_BASE = (env.PLAUSIBLE_BASE || 'https://plausible.io').replace(/\/$/, '');
const PLAUSIBLE_SITE = env.PLAUSIBLE_SITE_ID || env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || '';
const PLAUSIBLE_KEY = env.PLAUSIBLE_API_KEY || '';
const GSC_SITE = env.GSC_SITE || 'sc-domain:ziwei-insight.com';
const GSC_SA_FILE = env.GSC_SERVICE_ACCOUNT_FILE || '';
/** 曝光低于这个量级时排名均值全是噪声，不作为趋势判断依据。 */
const MIN_IMPRESSIONS_FOR_TREND = 50;

const alerts = [];
const lines = [];
const say = (text = '') => lines.push(text);
const flag = (level, text) => alerts.push(`- **[${level}]** ${text}`);

const b64url = (input) => Buffer.from(input).toString('base64url');
const pct = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
const change = (now, before) => (before > 0 ? ((now - before) / before) * 100 : now > 0 ? 100 : 0);
const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return iso(d);
};

// —————————————————— 站点健康（不需要任何密钥） ——————————————————
async function checkSite() {
  const checks = ['/', '/liunian/2027', '/liunian/2028', '/guides', '/full-preview', '/sitemap.xml', '/robots.txt'];
  const rows = [];
  for (const path of checks) {
    try {
      const res = await fetch(`${SITE_ORIGIN}${path}`, { redirect: 'follow' });
      rows.push({ path, status: res.status });
      if (res.status !== 200) flag('ALERT', `${path} 返回 ${res.status}`);
    } catch (error) {
      rows.push({ path, status: `ERR ${error.message.slice(0, 40)}` });
      flag('ALERT', `${path} 请求失败：${error.message.slice(0, 60)}`);
    }
  }
  let sitemapCount = 0;
  try {
    const xml = await (await fetch(`${SITE_ORIGIN}/sitemap.xml`)).text();
    sitemapCount = (xml.match(/<loc>/g) || []).length;
    if (sitemapCount < 30) flag('WARN', `sitemap 只有 ${sitemapCount} 条，低于预期 32 条`);
  } catch {
    flag('ALERT', 'sitemap.xml 无法读取');
  }
  say('### 站点健康');
  say('');
  say('| 路径 | 状态 |');
  say('| --- | --- |');
  for (const r of rows) say(`| \`${r.path}\` | ${r.status} |`);
  say('');
  say(`sitemap 收录条目：**${sitemapCount}**`);
  say('');
}

// —————————————————— Plausible ——————————————————
async function plausible(path, params) {
  const url = new URL(`${PLAUSIBLE_BASE}/api/v1/stats/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  let lastErr;
  // 统计接口偶发抖动不应让整份周报失败：重试一次，仍失败才抛错。
  for (let i = 0; i < 2; i += 1) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${PLAUSIBLE_KEY}` },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Plausible ${path} ${res.status}: ${(await res.text()).slice(0, 120)}`);
      return res.json();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw lastErr;
}

async function checkPlausible() {
  say('### 流量（Plausible，近 7 天 vs 前 7 天）');
  say('');
  if (!PLAUSIBLE_KEY || !PLAUSIBLE_SITE) {
    flag('WARN', '未配置 PLAUSIBLE_API_KEY / PLAUSIBLE_SITE_ID，本节跳过（其余检查照常）');
    say('_未配置 API Key，跳过。_');
    say('');
    return;
  }

  const agg = await plausible('aggregate', {
    site_id: PLAUSIBLE_SITE,
    period: '7d',
    metrics: 'visitors,pageviews,bounce_rate,visit_duration',
    compare: 'previous_period',
  });
  const r = agg.results || {};
  const v = r.visitors?.value ?? 0;
  const vPrev = r.visitors?.value === undefined ? 0 : Math.round(v / (1 + (r.visitors.change ?? 0) / 100));
  const pv = r.pageviews?.value ?? 0;
  const pvPrev = Math.round(pv / (1 + (r.pageviews.change ?? 0) / 100)) || 0;

  say('| 指标 | 本期 | 上期 | 变化 |');
  say('| --- | --- | --- | --- |');
  say(`| 访客 | ${v} | ${vPrev} | ${pct(change(v, vPrev))} |`);
  say(`| 浏览 | ${pv} | ${pvPrev} | ${pct(change(pv, pvPrev))} |`);
  say(`| 跳出率 | ${Math.round(r.bounce_rate?.value ?? 0)}% | — | — |`);
  say('');

  if (v === 0) flag('ALERT', '近 7 天访客为 0：埋点可能失效，或站点没有流量');
  else if (vPrev > 0 && change(v, vPrev) < -50) flag('WARN', `访客较上期下降 ${pct(change(v, vPrev))}，先确认埋点是否正常再判断流量`);

  const events = await plausible('breakdown', {
    site_id: PLAUSIBLE_SITE,
    period: '7d',
    property: 'event:name',
    metrics: 'events',
    limit: '20',
  });
  const counts = Object.fromEntries(
    (events.results || []).map((row) => [row['event:name'] ?? row.name ?? '', row.events ?? row.count ?? 0]),
  );
  say('事件计数（7 天）：');
  say('');
  for (const [name, count] of Object.entries(counts).sort((a, b) => b[1] - a[1])) say(`- \`${name}\`：${count}`);
  say('');

  const pages = await plausible('breakdown', {
    site_id: PLAUSIBLE_SITE,
    period: '7d',
    property: 'event:page',
    metrics: 'visitors',
    limit: '10',
  });
  say('落地页 Top 10（访客）：');
  say('');
  for (const row of pages.results || []) say(`- \`${row.page}\`：${row.visitors}`);
  say('');

  // 各平台访问量（visit:source 由 utm_source 归因，缺失时落 Direct）
  const sources = await plausible('breakdown', {
    site_id: PLAUSIBLE_SITE,
    period: '7d',
    property: 'visit:source',
    metrics: 'visitors,pageviews',
    limit: '12',
  });
  say('各平台访问（7 天）：');
  say('');
  say('| 来源 | 访客 | 浏览 |');
  say('| --- | --- | --- |');
  for (const row of sources.results || []) say(`| ${row.source} | ${row.visitors} | ${row.pageviews} |`);
  say('');

  // 获客漏斗：访问 → 排盘 → 注册 → 验证 → 结账 → 付款
  const funnel = [
    ['浏览页面', counts.pageview ?? 0],
    ['开始排盘', counts.chart_started ?? 0],
    ['完成排盘', counts.chart_completed ?? 0],
    ['注册成功', counts.signup_completed ?? 0],
    ['邮箱已验证', counts.email_verified ?? 0],
    ['发起结账', counts.checkout_started ?? 0],
    ['购买成功', counts.purchase_success ?? 0],
  ];
  say('获客漏斗（7 天）：');
  say('');
  say('| 阶段 | 事件数 | 阶段转化率 |');
  say('| --- | --- | --- |');
  let prev = null;
  for (const [label, n] of funnel) {
    const rate = prev && prev > 0 ? `${Math.round((n / prev) * 100)}%` : '—';
    say(`| ${label} | ${n} | ${rate} |`);
    prev = n;
  }
  say('');
  say('口径：注册量 = `signup_completed`；验证量 = `email_verified`；两者比率即邮箱验证率。');
  say('');

  const started = counts.chart_started ?? 0;
  const completed = counts.chart_completed ?? 0;
  const signups = counts.signup_completed ?? 0;
  const verified = counts.email_verified ?? 0;
  const checkout = counts.checkout_started ?? 0;
  const paid = counts.purchase_success ?? 0;

  if (started > 0 && completed === 0) flag('WARN', `开始排盘 ${started} 次但 0 次完成：先查 /api/reading 的成功率与前端报错`);
  if (completed > 0 && signups === 0) flag('WARN', '有排盘完成但无注册：登录/注册环节可能过度拦截');
  if (signups > 0 && verified === 0) flag('WARN', '有注册但 0 次邮箱验证：优先怀疑验证邮件进垃圾箱或链接失效');
  if (checkout > 0 && paid === 0) flag('WARN', `发起结账 ${checkout} 次但 0 次成功：检查支付页与回调`);
  if (paid > 0) say(`**已出现 ${paid} 笔 purchase_success（7 天内）—— 首单信号，值得回看来源页与文案。**`);
  say('');

  const preview = (pages.results || []).find((row) => String(row.page || '').startsWith('/full-preview'));
  if (preview) say(`\`/full-preview\` 访客：**${preview.visitors}**（对照 checkout_started 判断解锁卡效果）`);
  say('');
}

// —————————————————— Google Search Console ——————————————————
function gscJwt(clientEmail, privateKey) {
  const iat = Math.floor(Date.now() / 1000);
  const claim = b64url(
    JSON.stringify({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: TOKEN_URL,
      iat,
      exp: iat + 3600,
    }),
  );
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${head}.${claim}`);
  return `${head}.${claim}.${signer.sign(privateKey, 'base64url')}`;
}

async function gscToken() {
  const raw = GSC_SA_FILE ? fs.readFileSync(GSC_SA_FILE, 'utf8') : env.GSC_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('缺少服务账号：请设置 GSC_SERVICE_ACCOUNT_FILE 或 GSC_SERVICE_ACCOUNT_JSON');
  const sa = JSON.parse(raw);
  const assertion = gscJwt(sa.client_email, sa.private_key);
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!res.ok) throw new Error(`获取 GSC token 失败 ${res.status}：${(await res.text()).slice(0, 160)}`);
  return (await res.json()).access_token;
}

/** gcloud 用户授权（ADC）文件：不需要服务账号密钥，适合组织禁用了密钥创建的情况。 */
const ADC_FILE =
  env.GOOGLE_APPLICATION_CREDENTIALS || `${process.env.HOME}/.config/gcloud/application_default_credentials.json`;

function readAdc() {
  if (!fs.existsSync(ADC_FILE)) return null;
  const j = JSON.parse(fs.readFileSync(ADC_FILE, 'utf8'));
  if (j.type !== 'authorized_user' || !j.refresh_token) return null;
  return {
    client_id: j.client_id,
    client_secret: j.client_secret,
    refresh_token: j.refresh_token,
    // GSC API 要求带上配额项目；用 gcloud 设置过的那个。
    quotaProject: env.GSC_QUOTA_PROJECT || j.quota_project_id || '',
  };
}

/** 用 ADC 的 refresh token 换一个新的 access token（有效期一小时，每次运行现取）。 */
async function adcToken(adc) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: adc.client_id,
      client_secret: adc.client_secret,
      refresh_token: adc.refresh_token,
    }),
  });
  if (!res.ok) throw new Error(`刷新 ADC token 失败 ${res.status}：${(await res.text()).slice(0, 160)}（可能需要重新执行 gcloud auth application-default login）`);
  return (await res.json()).access_token;
}

async function gscQuery(token, site, body, quotaProject) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  if (quotaProject) headers['x-goog-user-project'] = quotaProject;
  const res = await fetch(`${GSC_API}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`GSC 查询失败 ${res.status}：${(await res.text()).slice(0, 160)}`);
  return res.json();
}

async function checkGsc() {
  say('### 搜索表现（GSC，近 7 个完整数据日）');
  say('');
  const adc = readAdc();
  let token;
  let quotaProject = '';
  if (GSC_SA_FILE || env.GSC_SERVICE_ACCOUNT_JSON) {
    token = await gscToken();
  } else if (adc) {
    token = await adcToken(adc);
    quotaProject = adc.quotaProject;
  } else {
    flag('WARN', '未配置 GSC 凭据，本节跳过（可执行 gcloud auth application-default login 获取用户授权）');
    say('_未配置 GSC 凭据，跳过。_');
    say('');
    return;
  }
  // GSC 数据有 2–3 天延迟，取最近 7 个可用日。
  const end = daysAgo(3);
  const start = daysAgo(9);
  const prevEnd = daysAgo(10);
  const prevStart = daysAgo(16);
  // 平均排名按曝光加权：逐日取算术平均时，某天只有 1 条曝光、排在第 80 位，
  // 就会和前 6 天的首页排名等权相加，低曝光站点上会反复误报「排名下滑」。
  const sum = (rows) =>
    rows.reduce(
      (acc, row) => ({
        clicks: acc.clicks + (row.clicks || 0),
        impressions: acc.impressions + (row.impressions || 0),
        weighted: acc.weighted + (row.position || 0) * (row.impressions || 0),
      }),
      { clicks: 0, impressions: 0, weighted: 0 },
    );

  const cur = sum((await gscQuery(token, GSC_SITE, { startDate: start, endDate: end, dimensions: ['date'] }, quotaProject)).rows || []);
  const prev = sum((await gscQuery(token, GSC_SITE, { startDate: prevStart, endDate: prevEnd, dimensions: ['date'] }, quotaProject)).rows || []);
  const ctr = (s) => (s.impressions ? (s.clicks / s.impressions) * 100 : 0);
  const pos = (s) => (s.impressions ? s.weighted / s.impressions : 0);

  say('| 指标 | 本期 | 上期 | 变化 |');
  say('| --- | --- | --- | --- |');
  say(`| 点击 | ${cur.clicks} | ${prev.clicks} | ${pct(change(cur.clicks, prev.clicks))} |`);
  say(`| 曝光 | ${cur.impressions} | ${prev.impressions} | ${pct(change(cur.impressions, prev.impressions))} |`);
  say(`| 点击率 | ${ctr(cur).toFixed(2)}% | ${ctr(prev).toFixed(2)}% | — |`);
  say(`| 平均排名（曝光加权） | ${pos(cur).toFixed(2)} | ${pos(prev).toFixed(2)} | ${pos(cur) - pos(prev) >= 0 ? '+' : ''}${(pos(cur) - pos(prev)).toFixed(2)} 位 |`);
  say('');
  if (cur.impressions === 0) flag('ALERT', `GSC 近 7 天 0 曝光（${start}~${end}）：页面可能尚未被索引`);
  // 曝光低于阈值时排名波动没有统计意义，不判定趋势。
  if (cur.impressions >= MIN_IMPRESSIONS_FOR_TREND && prev.impressions >= MIN_IMPRESSIONS_FOR_TREND && pos(prev) > 0) {
    const worse = (pos(cur) - pos(prev)) / pos(prev);
    if (worse > 0.2) {
      flag('WARN', `平均排名劣化 ${pos(prev).toFixed(1)} → ${pos(cur).toFixed(1)}（曝光加权，下滑 ${(worse * 100).toFixed(0)}%）：见上方内容簇表，确认是哪个簇拖低`);
    }
  }

  const queries = (await gscQuery(token, GSC_SITE, { startDate: start, endDate: end, dimensions: ['query'], rowLimit: 15 }, quotaProject)).rows || [];
  if (queries.length) {
    say('搜索词 Top 15（本期）：');
    say('');
    say('| 查询 | 曝光 | 点击 | 排名 |');
    say('| --- | --- | --- | --- |');
    for (const q of queries) say(`| ${q.keys[0]} | ${q.impressions} | ${q.clicks} | ${q.position.toFixed(1)} |`);
    say('');
  }

  // 分簇取全量页面（不只 Top 15），否则簇内曝光会被截断，排名均值失真。
  const pageQuery = { dimensions: ['page'], rowLimit: 200 };
  const pages = (await gscQuery(token, GSC_SITE, { startDate: start, endDate: end, ...pageQuery }, quotaProject)).rows || [];
  const prevPages = (await gscQuery(token, GSC_SITE, { startDate: prevStart, endDate: prevEnd, ...pageQuery }, quotaProject)).rows || [];
  const forecast = pages.filter((p) => String(p.keys[0]).includes('/liunian/'));
  const guides = pages.filter((p) => String(p.keys[0]).includes('/guides'));

  // 中文长尾页与新建的英文页竞争强度完全不同，混在一个均值里就看不出是谁在变。
  const CLUSTERS = ['中文流年', '英文内容', '其他'];
  const clusterOf = (url) => {
    const path = String(url).replace(SITE_ORIGIN, '');
    if (path.startsWith('/liunian/')) return '中文流年';
    if (path === '/en' || path.startsWith('/en/')) return '英文内容';
    return '其他';
  };
  const byCluster = (rows) => {
    const map = new Map();
    for (const row of rows) {
      const key = clusterOf(row.keys[0]);
      const acc = map.get(key) || { impressions: 0, weighted: 0 };
      acc.impressions += row.impressions || 0;
      acc.weighted += (row.position || 0) * (row.impressions || 0);
      map.set(key, acc);
    }
    return map;
  };
  const curClusters = byCluster(pages);
  const prevClusters = byCluster(prevPages);
  const empty = { impressions: 0, weighted: 0 };
  const cell = (s) => `${s.impressions} / ${s.impressions ? (s.weighted / s.impressions).toFixed(1) : '—'}`;

  say('内容簇表现（曝光 / 排名，本期 vs 上期）：');
  say('');
  say('| 内容簇 | 本期曝光 / 排名 | 上期曝光 / 排名 |');
  say('| --- | --- | --- |');
  for (const key of CLUSTERS) say(`| ${key} | ${cell(curClusters.get(key) || empty)} | ${cell(prevClusters.get(key) || empty)} |`);
  say('');
  if (!forecast.length) flag('WARN', '流年页在 GSC 中无任何曝光记录：还没进索引，或上线不足一周');
  for (const row of [...forecast, ...guides].slice(0, 6)) {
    say(`- \`${String(row.keys[0]).replace(SITE_ORIGIN, '')}\`：曝光 ${row.impressions}，点击 ${row.clicks}，排名 ${row.position.toFixed(1)}`);
  }
  say('');
}

// —————————————————— 索引状态（GSC URL Inspection API） ——————————————————
/**
 * 为什么需要这一段：searchAnalytics 只回报「有曝光」的页面，一个从没被收录的
 * URL 在里面永远不出现，看不出是「没收录」还是「收录了但没人搜」。URL Inspection
 * 能对单个 URL 给出明确的覆盖状态与最后一次抓取时间，是判断收录进度的唯一可靠口径。
 * 配额：每天 2000 次，这里只查固定十几条，远低于上限。
 */
const INSPECT_URLS = [
  '/',
  '/guides',
  '/full-preview',
  '/liunian/2026',
  '/liunian/2027',
  '/liunian/2028',
  '/liunian/2029',
  '/en',
  '/en/what-is-zi-wei-dou-shu',
  '/en/free-zi-wei-chart',
  '/en/twelve-palaces',
  '/en/four-transformations',
  '/en/how-to-read-a-zi-wei-chart',
  '/en/zi-wei-vs-bazi',
  '/en/2027-zi-wei-forecast',
];

/** GSC 的 coverageState 是英文枚举，翻成一句人话，避免每次都要回忆含义。 */
function coverageLabel(state) {
  const map = {
    'Submitted and indexed': '已收录',
    'Indexed, not submitted in sitemap': '已收录（未在 sitemap 中声明）',
    'Crawled - currently not indexed': '已抓取，未收录',
    'Discovered - currently not indexed': '已发现，未抓取',
    'URL is unknown to Google': 'Google 尚不知道这个 URL',
    'Excluded by ‘noindex’ tag': '被 noindex 排除',
    'Page with redirect': '重定向页',
    'Alternate page with proper canonical tag': '非规范页（canonical 指向别处）',
  };
  return map[state] || state || '未知';
}

async function checkIndexStatus() {
  say('### 索引状态（GSC URL Inspection）');
  say('');
  const adc = readAdc();
  let token;
  let quotaProject = '';
  if (GSC_SA_FILE || env.GSC_SERVICE_ACCOUNT_JSON) {
    token = await gscToken();
  } else if (adc) {
    token = await adcToken(adc);
    quotaProject = adc.quotaProject;
  } else {
    flag('WARN', '未配置 GSC 凭据，索引状态本节跳过');
    say('_未配置 GSC 凭据，跳过。_');
    say('');
    return;
  }

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  if (quotaProject) headers['x-goog-user-project'] = quotaProject;

  say('| URL | 覆盖状态 | 最后抓取 |');
  say('| --- | --- | --- |');
  let indexed = 0;
  let pending = 0;
  let failed = 0;

  for (const path of INSPECT_URLS) {
    const inspectionUrl = `${SITE_ORIGIN}${path}`;
    try {
      const res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
        method: 'POST',
        headers,
        body: JSON.stringify({ inspectionUrl, siteUrl: GSC_SITE, languageCode: 'zh-CN' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const r = json.inspectionResult?.indexStatusResult || {};
      const verdict = r.verdict || '';
      const state = r.coverageState || '';
      const crawled = r.lastCrawlTime ? r.lastCrawlTime.slice(0, 10) : '—';
      if (verdict === 'PASS' || String(state).startsWith('Submitted and indexed') || String(state).startsWith('Indexed')) {
        indexed += 1;
      } else if (String(state).includes('Crawled') || String(state).includes('Discovered')) {
        pending += 1;
      }
      say(`| \`${path}\` | ${coverageLabel(state)} | ${crawled} |`);
    } catch (err) {
      failed += 1;
      say(`| \`${path}\` | 查询失败 ${String(err).slice(0, 40)} | — |`);
    }
  }
  say('');
  say(`汇总：已收录 ${indexed} 条，已抓取/已发现待收录 ${pending} 条，查询失败 ${failed} 条。`);
  say('');
  if (failed > 0) flag('WARN', `${failed} 条 URL 的索引状态查询失败（配额或权限问题）`);
  if (indexed === 0) flag('ALERT', 'GSC 显示没有任何页面被收录：先查 sitemap 与手动提交');
  else if (indexed < 5) flag('INFO', `目前仅 ${indexed} 条被收录，新页仍在新站考察期`);
}

// —————————————————— 注册与转化（Supabase，只读） ——————————————————
/**
 * 为什么单独拉一次：注册、报告、订单三个数在 Plausible / GSC 里都看不到，
 * 想知道「有没有人来、有没有人买」，只能直接读库。
 * 用 service role key 只做 select，不写任何数据。
 */
async function checkAccounts() {
  const base = (env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const key = env.SUPABASE_SERVICE_ROLE_KEY || '';
  say('### 注册与转化（Supabase，只读）');
  say('');
  if (!base || !key) {
    flag('WARN', '未配置 Supabase 服务端密钥，注册/报告/订单本节跳过');
    say('_未配置 Supabase 服务端密钥，跳过。_');
    say('');
    return;
  }

  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const get = async (path) => {
    const res = await fetch(`${base}${path}`, { headers });
    if (!res.ok) throw new Error(`${path} → ${res.status}`);
    return res.json();
  };

  const [usersRaw, reports, orders] = await Promise.all([
    get('/auth/v1/admin/users?per_page=1000'),
    get('/rest/v1/reports?select=created_at&order=created_at.desc&limit=1000'),
    get('/rest/v1/orders?select=status,amount,currency,created_at&order=created_at.desc&limit=1000'),
  ]);

  const users = usersRaw.users || usersRaw;
  const day = (value) => String(value).slice(0, 10);
  const start = daysAgo(7);
  const prevStart = daysAgo(14);
  const count = (rows, field, from, to) => rows.filter((r) => day(r[field]) >= from && day(r[field]) < to).length;

  const signupNow = count(users, 'created_at', start, daysAgo(-1));
  const signupPrev = count(users, 'created_at', prevStart, start);
  const reportNow = count(reports, 'created_at', start, daysAgo(-1));
  const reportPrev = count(reports, 'created_at', prevStart, start);
  const paid = orders.filter((o) => o.status === 'paid');
  const paidNow = count(paid, 'created_at', start, daysAgo(-1));
  const pending = orders.filter((o) => o.status === 'pending').length;

  say('| 指标 | 近 7 天 | 前 7 天 | 累计 |');
  say('| --- | --- | --- | --- |');
  say(`| 新注册 | ${signupNow} | ${signupPrev} | ${users.length} |`);
  say(`| 新报告 | ${reportNow} | ${reportPrev} | ${reports.length} |`);
  say(`| 已付款订单 | ${paidNow} | ${count(paid, 'created_at', prevStart, start)} | ${paid.length} |`);
  say('');

  const byDay = {};
  for (const u of users) {
    const d = day(u.created_at);
    if (d >= start) byDay[d] = (byDay[d] || 0) + 1;
  }
  if (Object.keys(byDay).length) {
    say(`近 7 天注册分布：${Object.entries(byDay).sort().map(([d, n]) => `${d.slice(5)} ×${n}`).join('　')}`);
  } else {
    say(`近 7 天无新注册（最近一次：${users.length ? day(users.map((u) => u.created_at).sort().at(-1)) : '—'}）`);
  }
  say('');

  if (signupNow === 0) flag('WARN', '近 7 天 0 新注册：先看收录与首单，不要急着改注册流程');
  if (paid.length > 0) flag('INFO', `累计 ${paid.length} 笔已付款订单，请到支付后台核对是否为真实用户（排除自测）`);
  if (pending > 0) flag('WARN', `有 ${pending} 笔 pending 订单：可能是拉起支付未完成，属正常，但数量上升要看支付页`);
}

// —————————————————— 主流程 ——————————————————
async function main() {
  say(`# 数据体检 · ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}`);
  say('');
  say(`站点：${SITE_ORIGIN}　GSC 资源：\`${GSC_SITE}\``);
  say('');

  await checkSite();
  try {
    await checkPlausible();
  } catch (error) {
    flag('ALERT', `Plausible 拉数失败：${error.message}`);
  }
  try {
    await checkGsc();
  } catch (error) {
    flag('ALERT', `GSC 拉数失败：${error.message}`);
  }
  try {
    await checkIndexStatus();
  } catch (error) {
    flag('ALERT', `索引状态查询失败：${error.message}`);
  }
  try {
    await checkAccounts();
  } catch (error) {
    flag('ALERT', `账号数据拉取失败：${error.message}`);
  }

  say('## 需要处理');
  say('');
  if (alerts.length) alerts.forEach((a) => say(a));
  else say('无。所有指标在预期范围内。');
  say('');
  say('---');
  say('');
  say(
    `口径：GSC 取最近 7 个完整数据日（含 3 天延迟）并与前 7 日对比；排名按曝光加权（Σ排名×曝光/Σ曝光），曝光低于 ${MIN_IMPRESSIONS_FOR_TREND} 不判定趋势；Plausible 取 7d 与 previous_period 对比。`,
  );
  console.log(lines.join('\n'));
}

main().catch((error) => {
  console.error(`体检脚本异常：${error.stack || error.message}`);
  process.exit(1);
});