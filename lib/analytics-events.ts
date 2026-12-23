/**
 * 漏斗事件名（纯常量，无副作用）。
 * 客户端与 route handler 共用同一份，避免两端口径漂移。
 */
export const E = {
  PAGE_VIEW: 'page_view',
  CTA_CLICK: 'cta_click',
  CHART_SUBMIT_ATTEMPT: 'chart_submit_attempt',
  CHART_VALIDATION_FAILED: 'chart_validation_failed',
  CHART_STARTED: 'chart_started',
  CHART_REQUEST_STARTED: 'chart_request_started',
  CHART_REQUEST_FAILED: 'chart_request_failed',
  CHART_CACHE_REUSED: 'chart_cache_reused',
  CHART_COMPLETED: 'chart_completed',
  SIGNUP_COMPLETED: 'signup_completed',
  EMAIL_VERIFIED: 'email_verified',
  CHECKOUT_STARTED: 'checkout_started',
  PURCHASE_SUCCESS: 'purchase_success',
  PAYWALL_SEEN: 'paywall_seen',
  AUTH_REDIRECT: 'auth_redirect',
  TEASER_LOCK_VIEW: 'teaser_lock_view',
  TEASER_LOCK_CLICK: 'teaser_lock_click',
  PALACE_PICK: 'palace_pick',
  WHATSAPP_CONSULT_CLICK: 'whatsapp_consult_click',
  WHATSAPP_SHARE_CLICK: 'whatsapp_share_click',
  SHARE_CARD_CREATED: 'share_card_created',
} as const;

export type AnalyticsEvent = (typeof E)[keyof typeof E];