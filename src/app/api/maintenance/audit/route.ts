import { revalidatePath } from "next/cache";
import { auditExistingArticles } from "@/lib/maintenance";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const result = await auditExistingArticles();
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
  return Response.json({ ok: true, ...result });
}
