import type { MetadataRoute } from 'next';
import { IS_PUBLIC_SITE, SITE_URL } from '@/lib/seo';

/**
 * robots.txt：允许抓取公开页面，只挡住接口和 utm 之类的垃圾参数。
 * 不挡 ?lang=：canonical 与 hreflang 都靠它，挡掉会让爬虫看不到正确地址。
 * 账户、报告、登录、支付等私有页改用页面级 noindex——
 * 在 robots 里 Disallow 会让爬虫看不到 noindex 标签，反而不利于清理收录。
 *
 * 预览环境（域名不是正式站）整站禁止抓取，并配合 next.config 的 X-Robots-Tag，
 * 避免预览页被收录后与正式站抢同一批关键词。
 */
export default function robots(): MetadataRoute.Robots {
  if (!IS_PUBLIC_SITE) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/*?utm_', '/*&utm_', '/*?gclid=', '/*&gclid=', '/*?fbclid=', '/*&fbclid='],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
