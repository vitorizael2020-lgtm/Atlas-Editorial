import { revalidatePath } from "next/cache";
import { runEditorialAutomation } from "@/lib/automation";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  const expected = process.env.CRON_SECRET;
  const received = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!expected || received !== expected) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const result = await runEditorialAutomation({
    mode: "cron",
    maxPerRun: 1,
    deadlineMs: 260_000,
    respectDailyLimits: true,
  });

  revalidatePath("/");
  revalidatePath("/admin");
  for (const article of result.articles) {
    revalidatePath(`/${article.blog}`);
    revalidatePath(`/${article.blog}/${article.slug}`);
  }

  return Response.json({ ok: true, ...result });
}

export async function GET(request: Request) {
  return POST(request);
}
