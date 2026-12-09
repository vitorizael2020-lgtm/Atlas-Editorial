import {
  getAutomationLog,
  getAutomationState,
  saveAutomationState,
} from "@/lib/article-store";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const [state, log] = await Promise.all([getAutomationState(), getAutomationLog()]);
  return Response.json({ ok: true, state, log });
}

export async function DELETE(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const today = new Date().toISOString().slice(0, 10);
  const state = { date: today, counts: {} };
  await saveAutomationState(state);
  return Response.json({ ok: true, state });
}
