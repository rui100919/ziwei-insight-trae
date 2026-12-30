import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  outputFileTracingIncludes: { '/download/android': ['./releases/*.apk'] },
  /**
   * 预览环境统一回 X-Robots-Tag: noindex，比页面级 meta 更硬（页面 metadata 改不了它），
   * 避免 Railway 预览域名被搜索引擎单独收录。
   */
  async headers() {
    const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
    if (site === 'https://ziwei-insight.com') return [];
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  /**
   * 语言别名重定向。
   * /en、/ko、/es 有独立落地页；其余语言没有对应路由，直接访问会落到 404，
   * 而 404 页面会被 Next 注入 noindex，与根布局的 index 冲突。
   * 这里把它们统一指向首页的语言参数，由 LangProvider 接管切换。
   */
  async redirects() {
    return ['fr', 'de', 'ja'].map((lang) => ({
      source: `/${lang}`,
      destination: `/?lang=${lang}`,
      permanent: false,
    }));
  },
};

export default nextConfig;