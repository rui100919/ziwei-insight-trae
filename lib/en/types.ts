/** 英文内容页数据结构：所有 /en 下的文章共用一套渲染与元数据生成逻辑。 */
export type EnSection = { heading: string; paragraphs: string[] };
export type EnFaq = { question: string; answer: string };

export type EnArticle = {
  /** URL 片段，挂在 /en/ 下 */
  slug: string;
  /** 面包屑与导航用的短名 */
  name: string;
  eyebrow: string;
  title: string;
  metaTitle: string;
  description: string;
  readMinutes: number;
  lead: string[];
  sections: EnSection[];
  faq: EnFaq[];
  /** 相关文章 slug（不含 /en/ 前缀） */
  related: string[];
};

export function articlePath(article: EnArticle): string {
  return `/en/${article.slug}`;
}

/** JSON-LD：Article + FAQPage，与中文页保持同一套结构化数据策略。 */
export function articleJsonLd(article: EnArticle, site: string, path: string) {
  const url = `${site}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        inLanguage: 'en',
        mainEntityOfPage: url,
        url,
        author: { '@type': 'Organization', name: 'Zi Wei Insight', url: site },
        publisher: { '@type': 'Organization', name: 'Zi Wei Insight', url: site },
      },
      {
        '@type': 'FAQPage',
        mainEntity: article.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

export function articleMetadata(article: EnArticle) {
  const path = articlePath(article);
  return {
    title: article.metaTitle,
    description: article.description,
    alternates: { canonical: path, languages: { en: path, 'x-default': '/' } },
    openGraph: {
      type: 'article' as const,
      url: path,
      siteName: 'Zi Wei Insight',
      title: article.metaTitle,
      description: article.description,
    },
    // 不写 twitter 会继承根布局的中文卡片文案，分享到 WhatsApp / X 时标题会变成中文。
    twitter: {
      card: 'summary_large_image' as const,
      title: article.metaTitle,
      description: article.description,
    },
  };
}