import { buildBuyingOptions, hasPurchaseIntent } from "./buying-options";
import { blogs } from "./content";
import type { Article } from "./types";

function wordCount(article: Article) {
  return article.content.join(" ").split(/\s+/).filter(Boolean).length;
}

export function scoreProductPickCandidate(article: Article) {
  const text = [
    article.seoTitle,
    article.discoverTitle,
    article.summary,
    article.category,
    article.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  if (/compr|oferta|precio|barat|descuento|amazon|pccomponentes|mediamarkt/.test(text)) score += 30;
  if (/mejor|mejores|comparativa|comparar|vs/.test(text)) score += 20;
  if (/xiaomi|poco|iphone|samsung|ssd|portatil|smart tv|auriculares|fire tv|kindle/.test(text)) {
    score += 20;
  }
  if (/tablet|playstation|ram|wifi|router|mesh|teclado|raton|freidora|camara|smartwatch|reloj|silla|monitor|altavoz|bicicleta/.test(text)) {
    score += 20;
  }
  if (/centros? de datos|infraestructura|interrupcion|caida|servidores|aws/.test(text)) score -= 35;
  if (/coche electrico|carga|tesla|byd|mg|dacia/.test(text)) score += 12;
  if (article.blog === "chollostech") score += 12;
  if (article.blog === "ia-facil") score += 4;
  if (wordCount(article) >= 850) score += 6;
  return score;
}

export function auditMonetization(articles: Article[]) {
  const published = articles.filter((article) => article.status === "published");
  const purchaseIntent = published.filter(hasPurchaseIntent);
  const withExplicitPicks = purchaseIntent.filter((article) => article.productPicks?.length);
  const withAffiliateLinks = published.filter((article) => article.affiliates?.length);
  const withGeneratedBuyingOptions = purchaseIntent.filter(
    (article) => buildBuyingOptions(article).length > 0,
  );
  const candidates = purchaseIntent
    .filter((article) => !article.productPicks?.length)
    .map((article) => ({
      blog: article.blog,
      slug: article.slug,
      title: article.seoTitle,
      score: scoreProductPickCandidate(article),
      autoOptions: buildBuyingOptions(article).length,
      wordCount: wordCount(article),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 15);

  return {
    published: published.length,
    purchaseIntent: purchaseIntent.length,
    withExplicitProductPicks: withExplicitPicks.length,
    missingExplicitProductPicks: purchaseIntent.length - withExplicitPicks.length,
    withAffiliateLinks: withAffiliateLinks.length,
    withGeneratedBuyingOptions: withGeneratedBuyingOptions.length,
    byBlog: blogs.map((blog) => {
      const blogArticles = published.filter((article) => article.blog === blog.slug);
      const blogPurchaseIntent = blogArticles.filter(hasPurchaseIntent);
      return {
        blog: blog.slug,
        articles: blogArticles.length,
        purchaseIntent: blogPurchaseIntent.length,
        missingExplicitProductPicks: blogPurchaseIntent.filter(
          (article) => !article.productPicks?.length,
        ).length,
        affiliateArticles: blogArticles.filter((article) => article.affiliates?.length).length,
      };
    }),
    topProductPickCandidates: candidates,
  };
}
