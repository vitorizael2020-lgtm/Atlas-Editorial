import { revalidatePath } from "next/cache";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";
import {
  getGeneratedImageStorageStats,
  generatedImageStorageLimitBytes,
  pruneGeneratedArticleImages,
  vacuumGeneratedArticleImages,
} from "@/lib/generated-image-store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();

  return Response.json({
    ok: true,
    storage: await getGeneratedImageStorageStats(),
  });
}

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();

  const body = await request.json().catch(() => ({}));
  const keepLatest = Number(body.keepLatest ?? 60);
  const minKeep = Number(body.minKeep ?? 20);
  const targetMaxMb = Number(body.targetMaxMb ?? 160);
  const targetMaxBytes =
    Number.isFinite(targetMaxMb) && targetMaxMb > 0
      ? Math.round(targetMaxMb * 1024 * 1024)
      : generatedImageStorageLimitBytes();

  let result = await pruneGeneratedArticleImages({
    keepLatest,
    minKeep,
    targetMaxBytes,
  });

  if (body.vacuum !== false && result.removed > 0) {
    result = {
      ...result,
      after: await vacuumGeneratedArticleImages(),
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return Response.json({ ok: true, ...result });
}
