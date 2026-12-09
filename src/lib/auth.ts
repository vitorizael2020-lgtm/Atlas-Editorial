export function isAdminCookieAuthorized(cookieStore: {
  get: (name: string) => { value?: string } | undefined;
}) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return true;
  return cookieStore.get("admin_secret")?.value === secret;
}

export function isAdminRequestAuthorized(request: Request) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return true;

  const headerSecret = request.headers.get("x-admin-secret");
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookieSecret = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("admin_secret="))
    ?.split("=")[1];

  return headerSecret === secret || bearer === secret || cookieSecret === secret;
}

export function unauthorized() {
  return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}
