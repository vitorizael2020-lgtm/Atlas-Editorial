import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/article-store";
import { blogs } from "@/lib/content";
import { parseArticleDate } from "@/lib/dates";
import { isPublicListingArticle } from "@/lib/display-ranking";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600; // 1 hour cache

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllArticles();
  const staticRoutes = ["", "/herramientas", "/privacidad", "/terminos", "/contacto", "/sobre-nosotros", "/politica-editorial"].map(
    (route) => ({
      url: absoluteUrl(route),
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.5,
    }),
  );

  const blogRoutes = blogs.map((blog) => ({
    url: absoluteUrl(`/${blog.slug}`),
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  const articleRoutes = articles
    .filter((article) => article.status === "published" && isPublicListingArticle(article))
    .map((article) => ({
      url: absoluteUrl(`/${article.blog}/${article.slug}`),
      lastModified: parseArticleDate(article.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...staticRoutes, ...blogRoutes, ...articleRoutes];
}
