import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  /**
   * 语言别名重定向。
   * /en、/ko 有独立落地页；其余语言没有对应路由，直接访问会落到 404，
   * 而 404 页面会被 Next 注入 noindex，与根布局的 index 冲突。
   * 这里把它们统一指向首页的语言参数，由 LangProvider 接管切换。
   */
  async redirects() {
    return ['es', 'fr', 'de', 'ja'].map((lang) => ({
      source: `/${lang}`,
      destination: `/?lang=${lang}`,
      permanent: false,
    }));
  },
};

export default nextConfig;