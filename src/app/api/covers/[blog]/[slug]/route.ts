import { getArticleStore } from "@/lib/article-store";
import { getBlog } from "@/lib/content";
import { renderArticleCover } from "@/lib/covers";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ blog: string; slug: string }> },
) {
  const { blog: blogSlug, slug } = await params;
  const blog = getBlog(blogSlug);
  const article = await getArticleStore(blogSlug, slug);

  if (!blog || !article) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(renderArticleCover(article, blog), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
