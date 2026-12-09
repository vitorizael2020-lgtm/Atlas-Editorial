import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const form = await request.formData();
  const secret = String(form.get("secret") ?? "");
  const next = String(form.get("next") ?? "/admin");

  if (!process.env.ADMIN_SECRET || secret === process.env.ADMIN_SECRET) {
    const cookieStore = await cookies();
    cookieStore.set("admin_secret", secret, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    redirect(next.startsWith("/") ? next : "/admin");
  }

  redirect("/login?error=1");
}
