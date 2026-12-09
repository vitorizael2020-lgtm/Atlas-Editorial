import { getMetrics, saveMetrics } from "@/lib/article-store";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";
import type { BlogMetric } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const metrics = await getMetrics();
  return Response.json({ ok: true, metrics });
}

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const body = (await request.json()) as BlogMetric;
  const metric: BlogMetric = {
    blog: body.blog,
    week: body.week,
    impressions: Number(body.impressions || 0),
    clicks: Number(body.clicks || 0),
    affiliateRevenue: Number(body.affiliateRevenue || 0),
    adsenseRevenue: Number(body.adsenseRevenue || 0),
    decision: body.decision ?? "keep",
  };
  const metrics = await getMetrics();
  const next = [
    metric,
    ...metrics.filter((item) => !(item.blog === metric.blog && item.week === metric.week)),
  ];
  await saveMetrics(next);
  return Response.json({ ok: true, metric });
}
