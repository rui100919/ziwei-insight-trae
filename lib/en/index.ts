import { CORE_ARTICLES } from './articles-core';
import { MORE_ARTICLES } from './articles-more';
import type { EnArticle } from './types';

export const EN_ARTICLES: EnArticle[] = [...CORE_ARTICLES, ...MORE_ARTICLES];

export function getEnArticle(slug: string): EnArticle | undefined {
  return EN_ARTICLES.find((article) => article.slug === slug);
}

export * from './types';