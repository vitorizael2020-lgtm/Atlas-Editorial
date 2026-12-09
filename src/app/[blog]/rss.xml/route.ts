import { getArticlesByBlogStore } from "@/lib/article-store";
import { blogs, getBlog, siteConfig } from "@/lib/content";
import { rssDate } from "@/lib/dates";
import { isPublicListingArticle } from "@/lib/display-ranking";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600; // 1 hour cache

export function generateStaticParams() {
  return blogs.map((blog) => ({ blog: blog.slug }));
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ blog: string }> },
) {
  const { blog: blogSlug } = await params;
  const blog = getBlog(blogSlug);

  if (!blog) {
    return new Response("Not found", { status: 404 });
  }

  const items = (await getArticlesByBlogStore(blog.slug))
    .filter(isPublicListingArticle)
    .map(
      (article) => `<item>
  <title>${escapeXml(article.seoTitle)}</title>
  <description>${escapeXml(article.metaDescription)}</description>
  <link>${absoluteUrl(`/${blog.slug}/${article.slug}`)}</link>
  <guid>${absoluteUrl(`/${blog.slug}/${article.slug}`)}</guid>
  <pubDate>${rssDate(article.publishedAt)}</pubDate>
</item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>${escapeXml(blog.name)}</title>
  <description>${escapeXml(blog.description)}</description>
  <link>${absoluteUrl(`/${blog.slug}`)}</link>
  <language>es-ES</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <generator>${escapeXml(siteConfig.name)}</generator>
  ${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
