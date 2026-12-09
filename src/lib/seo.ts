import type { Article, Blog } from "./types";
import { getEditor, siteConfig } from "./content";
import { articleCoverMeta, displayCoverPath } from "./covers";
import { structuredArticleDate } from "./dates";

export function absoluteUrl(path = "") {
  const base = siteConfig.url.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function articleImageUrl(article: Article) {
  const image = displayCoverPath(article.heroImage, articleCoverMeta(article));
  return image.startsWith("/") ? absoluteUrl(image) : image;
}

export function articleJsonLd(article: Article, blog: Blog) {
  const url = absoluteUrl(`/${blog.slug}/${article.slug}`);
  const editor = getEditor(article.editorId ?? blog.editorId);
  const base = {
    "@context": "https://schema.org",
    "@type": article.schemaType === "FAQPage" ? "Article" : article.schemaType,
    headline: article.seoTitle,
    alternativeHeadline: article.discoverTitle,
    description: article.metaDescription,
    image: articleImageUrl(article),
    datePublished: structuredArticleDate(article.publishedAt),
    dateModified: structuredArticleDate(article.updatedAt),
    inLanguage: "es-ES",
    mainEntityOfPage: url,
    author: {
      "@type": "Person",
      name: editor.name,
      jobTitle: editor.role,
      url: absoluteUrl(`/autores/${editor.id}`),
    },
    publisher: {
      "@type": "Organization",
      name: blog.name,
    },
  };

  if (!article.faqs.length) return base;

  return [
    base,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];
}
