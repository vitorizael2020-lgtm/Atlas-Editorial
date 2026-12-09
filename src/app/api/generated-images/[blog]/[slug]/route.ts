import { getArticleStore } from "@/lib/article-store";
import { getBlog } from "@/lib/content";
import { renderArticleCover } from "@/lib/covers";
import { getGeneratedArticleImage } from "@/lib/generated-image-store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ blog: string; slug: string }> },
) {
  const { blog, slug } = await params;
  const image = await getGeneratedArticleImage(blog, slug);

  if (!image) {
    const blogConfig = getBlog(blog);
    const article = await getArticleStore(blog, slug);

    if (blogConfig && article) {
      return new Response(renderArticleCover(article, blogConfig), {
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          "X-Image-Fallback": "cover",
        },
      });
    }

    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Image-Model": image.model,
    },
  });
}
