import { E, type AnalyticsEvent } from './analytics-events';

/**
 * 服务端事件上报（Plausible Events API）。
 *
 * 只给「浏览器里拿不到的时刻」用，目前唯一场景是邮箱验证完成：
 * 用户在邮件客户端点链接，落地即被 302 跳转，前端没有机会上报。
 *
 * 隐私约束：
 * - 只上报事件名、页面路径与枚举型属性；绝不传邮箱、token、token_hash。
 * - 转发真实 User-Agent（不含任何个人信息），保证设备/浏览器维度可用。
 * - 失败静默：埋点绝不能影响验证流程，超时 800ms 后放行。
 */
export async function trackServerEvent(
  name: AnalyticsEvent,
  options: { path: string; props?: Record<string, string | number | boolean>; userAgent?: string | null },
): Promise<void> {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return;

  const site = (process.env.NEXT_PUBLIC_SITE_URL || `https://${domain}`).replace(/\/$/, '');

  try {
    await fetch('https://plausible.io/api/event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': options.userAgent || 'ZiWei-Insight-Server/1.0',
      },
      body: JSON.stringify({
        name,
        domain,
        url: `${site}${options.path}`,
        props: options.props,
      }),
      signal: AbortSignal.timeout(800),
    });
  } catch {
    /* 埋点失败不影响主流程 */
  }
}

export { E };