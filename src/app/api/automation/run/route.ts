import { revalidatePath } from "next/cache";
import { runEditorialAutomation } from "@/lib/automation";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const body = await request.json().catch(() => ({}));
  const result = await runEditorialAutomation({
    mode: "manual",
    maxPerRun: Number(body.maxPerRun ?? 3),
    respectDailyLimits: body.respectDailyLimits !== false,
  });

  revalidatePath("/");
  revalidatePath("/admin");
  for (const article of result.articles) {
    revalidatePath(`/${article.blog}`);
    revalidatePath(`/${article.blog}/${article.slug}`);
  }

  return Response.json({ ok: true, ...result });
}
