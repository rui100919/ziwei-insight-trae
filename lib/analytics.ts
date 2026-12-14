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

/** 漏斗事件命名 — 七个关键事件，前后端统一口径。 */
export const E = {
  PAGE_VIEW: 'page_view',
  CTA_CLICK: 'cta_click',
  CHART_STARTED: 'chart_started',
  CHART_COMPLETED: 'chart_completed',
  SIGNUP_COMPLETED: 'signup_completed',
  CHECKOUT_STARTED: 'checkout_started',
  PURCHASE_SUCCESS: 'purchase_success',
  PAYWALL_SEEN: 'paywall_seen',
  AUTH_REDIRECT: 'auth_redirect',
  TEASER_LOCK_VIEW: 'teaser_lock_view',
  TEASER_LOCK_CLICK: 'teaser_lock_click',
  WHATSAPP_CONSULT_CLICK: 'whatsapp_consult_click',
  WHATSAPP_SHARE_CLICK: 'whatsapp_share_click',
} as const;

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

// 进入站内即落一次首访归因，保证后续任何事件（含无 utm 的页内跳转）都带得上来源。
if (typeof window !== 'undefined') resolveNetwork();