import type { MetadataRoute } from 'next';
import { ALL_GUIDES, guidePath } from '@/lib/guides';
import { EN_ARTICLES, articlePath } from '@/lib/en';
import { SITE_URL, langAlternates } from '@/lib/seo';
import { synastryLocale } from '@/lib/synastry/seo';

/**
 * 站点地图：收录全部公开可索引页面。
 * 账户、支付、报告等私密页不收录。
 *
 * 语言口径与页面里的 hreflang 完全一致：
 * - 首页一组走独立路径（/、/en、/es、/ko）；
 * - 排盘页与样品页内容随 ?lang= 变化，用 lib/seo 的 langAlternates 生成同一组 hreflang；
 *   不再单独收录 /ko/chart/new、/ko/full-preview —— 它们会和 ?lang=ko 抢同一批词。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  const now = new Date();

  const homeLanguages = { en: `${base}/en`, es: `${base}/es`, ko: `${base}/ko`, 'x-default': `${base}/` };

  const guides: MetadataRoute.Sitemap = ALL_GUIDES.map((guide) => ({
    url: `${base}${guidePath(guide)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: { languages: homeLanguages },
    },
    { url: `${base}/en`, lastModified: now, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: homeLanguages } },
    { url: `${base}/es`, lastModified: now, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: homeLanguages } },
    { url: `${base}/ko`, lastModified: now, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: homeLanguages } },
    {
      url: `${base}/chart/new`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: { languages: langAlternates('/chart/new') },
    },
    {
      url: `${base}/full-preview`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: { languages: langAlternates('/full-preview') },
    },
    { url: `${base}/zh-hant/synastry`, lastModified: now, changeFrequency: 'monthly', priority: 0.8, alternates: { languages: synastryLocale('/synastry', undefined).languages } },
    { url: `${base}/synastry`, lastModified: now, changeFrequency: 'monthly', priority: 0.8, alternates: { languages: synastryLocale('/synastry', undefined).languages } },
    { url: `${base}/synastry/me`, lastModified: now, changeFrequency: 'monthly', priority: 0.8, alternates: { languages: synastryLocale('/synastry/me', undefined).languages } },
    { url: `${base}/synastry/new`, lastModified: now, changeFrequency: 'monthly', priority: 0.3, alternates: { languages: synastryLocale('/synastry/new', undefined).languages } },
    { url: `${base}/daily-fortune`, lastModified: now, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: langAlternates('/daily-fortune') } },
    { url: `${base}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/guides/overseas-birth-time`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    ...guides,
    { url: `${base}/liunian/2026`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/liunian/2027`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/liunian/2028`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/liunian/2029`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/en/what-is-zi-wei-dou-shu`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/en/free-zi-wei-chart`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/en/read-chart-screenshot`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/read-chart-screenshot`, changeFrequency: 'monthly', priority: 0.8 },
    ...EN_ARTICLES.map((article) => ({
      url: `${base}${articlePath(article)}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: `${base}/legal`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
