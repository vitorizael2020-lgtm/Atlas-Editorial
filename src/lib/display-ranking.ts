import type { Article } from "./types";

const weakLeadTerms =
  /(navy|militar|defensa|guerra|submarin|mina naval|drones submarinos|vigilancia maritima)/i;

function haystack(article: Article) {
  return [
    article.seoTitle,
    article.discoverTitle,
    article.category,
    article.summary,
    ...article.tags,
  ].join(" ");
}

export function isStrongPublicLead(article: Article) {
  return !weakLeadTerms.test(haystack(article));
}

export const isPublicListingArticle = isStrongPublicLead;

export function sortForPublicDisplay(articles: Article[]) {
  return [...articles].sort((a, b) => {
    const aStrong = isStrongPublicLead(a) ? 1 : 0;
    const bStrong = isStrongPublicLead(b) ? 1 : 0;
    if (aStrong !== bStrong) return bStrong - aStrong;

    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}
