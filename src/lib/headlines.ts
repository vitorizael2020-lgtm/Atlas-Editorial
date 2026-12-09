import type { Article } from "./types";

export function listingTitle(article: Article) {
  const title = article.discoverTitle?.trim();
  return title && title.length >= 24 ? title : article.seoTitle;
}
