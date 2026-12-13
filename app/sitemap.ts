import type { MetadataRoute } from 'next';
import { ALL_GUIDES, guidePath } from '@/lib/guides';
import { EN_ARTICLES, articlePath } from '@/lib/en';

/**
 * 站点地图：收录全部公开可索引页面。
 * 账户、支付、报告等私密页不收录。
 *
 * 内容页（导览 + 25 篇宫位/主星 + 流年）是自然搜索的主要入口，
 * 之前只收录 3 页，等于把内容页排除在索引之外。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com').replace(/\/$/, '');
  const now = new Date();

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
      alternates: {
        languages: { ko: `${base}/ko`, en: `${base}/en`, es: `${base}/es`, 'x-default': `${base}/` },
      },
    },
    { url: `${base}/chart/new`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    {
      url: `${base}/ko/chart/new`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
      alternates: { languages: { ko: `${base}/ko/chart/new`, 'x-default': `${base}/chart/new` } },
    },
    { url: `${base}/full-preview`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/synastry`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/synastry/me`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/synastry/new`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    {
      url: `${base}/ko/full-preview`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: { languages: { ko: `${base}/ko/full-preview`, 'x-default': `${base}/full-preview` } },
    },
    { url: `${base}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...guides,
    { url: `${base}/liunian/2026`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/liunian/2027`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/liunian/2028`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/liunian/2029`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/en`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    {
      url: `${base}/es`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: { ko: `${base}/ko`, en: `${base}/en`, es: `${base}/es`, 'x-default': `${base}/` },
      },
    },
    {
      url: `${base}/ko`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: { ko: `${base}/ko`, en: `${base}/en`, es: `${base}/es`, 'x-default': `${base}/` },
      },
    },
    { url: `${base}/en/what-is-zi-wei-dou-shu`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/en/free-zi-wei-chart`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ...EN_ARTICLES.map((article) => ({
      url: `${base}${articlePath(article)}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: `${base}/legal`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
}