import { revalidatePath } from "next/cache";
import { backfillProductPicks, cleanupWeakProductPicks } from "@/lib/maintenance";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";
import { blogs } from "@/lib/content";

export const dynamic = "force-dynamic";

const ALL_BLOG_SLUGS = blogs.map((blog) => blog.slug);

/**
 * Resolve the list of blogs to process from a request body.
 *
 * Accepts (in priority order):
 *   - `blogs: ["chollostech","ia-facil"]` — explicit array
 *   - `blogs: "all"` — every configured blog
 *   - `blog: "chollostech"` — legacy single-blog form
 *   - nothing — defaults to `chollostech` to preserve previous behaviour
 *
 * Unknown slugs are dropped silently so a typo can't trigger work on an
 * unintended blog.
 */
function resolveBlogs(body: Record<string, unknown>): string[] {
  const raw = body.blogs;
  if (Array.isArray(raw)) {
    return raw.filter((value): value is string => typeof value === "string" && ALL_BLOG_SLUGS.includes(value));
  }
  if (raw === "all" || body.blog === "all") return ALL_BLOG_SLUGS;
  if (typeof body.blog === "string" && ALL_BLOG_SLUGS.includes(body.blog)) {
    return [body.blog];
  }
  return ["chollostech"];
}

type Change = { path: string; title: string; score: number };

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const targetBlogs = resolveBlogs(body);
  const minScore = Number(body.minScore ?? 50);

  const revalidate = (changes: Change[]) => {
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/sitemap.xml");
    for (const blog of targetBlogs) revalidatePath(`/${blog}`);
    for (const change of changes) revalidatePath(`/${change.path}`);
  };

  if (body.cleanup === true) {
    const perBlog = [] as { blog: string; removed: number; changes: Change[] }[];
    const allChanges: Change[] = [];
    for (const blog of targetBlogs) {
      const result = await cleanupWeakProductPicks({ blog, minScore });
      perBlog.push({ blog, removed: result.removed, changes: result.changes });
      allChanges.push(...result.changes);
    }
    revalidate(allChanges);
    return Response.json({
      ok: true,
      blogs: targetBlogs,
      removed: allChanges.length,
      perBlog,
      changes: allChanges,
    });
  }

  const max = Number(body.max ?? 20);
  const perBlog = [] as { blog: string; updated: number; changes: Change[] }[];
  const allChanges: Change[] = [];
  for (const blog of targetBlogs) {
    const result = await backfillProductPicks({ max, blog, minScore });
    perBlog.push({ blog, updated: result.updated, changes: result.changes });
    allChanges.push(...result.changes);
  }
  revalidate(allChanges);

  return Response.json({
    ok: true,
    blogs: targetBlogs,
    updated: allChanges.length,
    perBlog,
    changes: allChanges,
  });
}
