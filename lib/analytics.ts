'use client';

/**
 * Plausible 自定义事件封装。
 *
 * Plausible 自动追踪：页面浏览、出站链接、404。
 * 手动 trackEvent 用于转化漏斗关键点，全部事件自动附带 network（首访来源），
 * 便于按 TikTok / YouTube / Facebook / Instagram 拆开看漏斗。
 *
 * 隐私红线：只允许 number/string/boolean，且不得传入出生日期、时间、地点、
 * 邮箱、订单号、支付凭证等任何可识别信息。未配置 NEXT_PUBLIC_PLAUSIBLE_DOMAIN
 * 时（window.plausible 不存在）静默 no-op。
 */

type TrackProps = Record<string, number | string | boolean | undefined | null>;

declare global {
  interface Window {
    plausible?: (event: string, props?: TrackProps) => void;
  }
}

import { E } from './analytics-events';

/** 漏斗事件命名 — 前后端共用同一份常量（见 analytics-events.ts）。 */
export { E } from './analytics-events';

const NETWORK_KEY = 'zi_network';

const NETWORK_ALIASES: Record<string, string> = {
  tiktok: 'tiktok',
  douyin: 'tiktok',
  youtube: 'youtube',
  yt: 'youtube',
  facebook: 'facebook',
  fb: 'facebook',
  meta: 'facebook',
  instagram: 'instagram',
  ig: 'instagram',
  threads: 'instagram',
};

/** 只保留字母数字与下划线，长度封顶，防止把任意查询串写进埋点。 */
function normalizeSource(raw: string | null | undefined): string {
  const v = (raw || '').trim().toLowerCase();
  if (!v) return '';
  const alias = NETWORK_ALIASES[v];
  if (alias) return alias;
  const cleaned = v.replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return cleaned;
}

/** 首访归因：优先 utm_source，其次引荐域名；本次会话内固定，不随站内跳转变化。 */
function resolveNetwork(): string {
  if (typeof window === 'undefined') return '';
  try {
    const cached = window.sessionStorage.getItem(NETWORK_KEY);
    if (cached) return cached;

    let network = normalizeSource(new URLSearchParams(window.location.search).get('utm_source'));
    if (!network) {
      const ref = document.referrer ? new URL(document.referrer).hostname : '';
      if (ref && !ref.endsWith('ziwei-insight.com')) network = normalizeSource(ref.replace(/^www\./, '').split('.')[0]);
    }
    if (network) window.sessionStorage.setItem(NETWORK_KEY, network);
    return network;
  } catch {
    return '';
  }
}

export function trackEvent(name: string, props?: TrackProps) {
  if (typeof window === 'undefined') return;
  const fn = window.plausible;
  if (typeof fn !== 'function') return;
  const network = resolveNetwork();
  fn(name, network ? { ...(props || {}), network } : props || {});
}

/**
 * 同一浏览器会话只上报一次，用于支付成功这类绝不能重复计数的事件。
 * 服务端仍以订单幂等为准，这里只做前端去重。
 */
export function trackOnce(key: string, name: string, props?: TrackProps) {
  if (typeof window === 'undefined') return;
  try {
    const k = `zi_once:${key}`;
    if (window.sessionStorage.getItem(k)) return;
    window.sessionStorage.setItem(k, '1');
  } catch {
    /* 隐私模式禁用 storage 时照常上报，不阻塞流程 */
  }
  trackEvent(name, props);
}

/**
 * 支付成功专用去重：以订单标识为键写 localStorage，
 * 刷新、后退、关标签重开、隔天再访问同一成功页都不会重复上报。
 *
 * 已知限制：换浏览器/换设备仍会上报一次。Plausible 事件按访客去重，
 * 影响可控；若要绝对唯一，需要在订单表记录已上报时间（涉及数据库结构变更）。
 */
export function trackPaidOnce(orderKey: string, props?: TrackProps) {
  if (typeof window === 'undefined' || !orderKey) return;
  try {
    const k = `zi_paid:${orderKey}`;
    if (window.localStorage.getItem(k)) return;
    window.localStorage.setItem(k, '1');
  } catch {
    /* 隐私模式禁用 storage 时照常上报，不阻塞流程 */
  }
  trackEvent(E.PURCHASE_SUCCESS, props);
}

// 进入站内即落一次首访归因，保证后续任何事件（含无 utm 的页内跳转）都带得上来源。
if (typeof window !== 'undefined') resolveNetwork();