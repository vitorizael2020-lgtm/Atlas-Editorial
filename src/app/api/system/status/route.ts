import { getSystemStatus } from "@/lib/system-status";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  return Response.json({ ok: true, status: await getSystemStatus() });
}
