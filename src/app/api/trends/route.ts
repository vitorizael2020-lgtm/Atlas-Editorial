import { scoreTrend } from "@/lib/trends";
import { collectSourceSignals } from "@/lib/source-monitor";

export const dynamic = "force-dynamic";

function extractItems(xml: string) {
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  const titleRegex = /<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/;
  const trafficRegex = /<ht:approx_traffic>(.*?)<\/ht:approx_traffic>/;
  const items: { title: string; traffic: string }[] = [];
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const titleMatch = titleRegex.exec(block);
    const trafficMatch = trafficRegex.exec(block);
    const rawTitle = titleMatch?.[1] ?? titleMatch?.[2] ?? "";
    const title = rawTitle
      .replace(/&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .trim();

    if (title) {
      items.push({
        title,
        traffic: trafficMatch?.[1] ?? "0",
      });
    }
  }

  return items;
}

export async function GET() {
  const response = await fetch("https://trends.google.com/trending/rss?geo=ES", {
    next: { revalidate: 1800 },
    headers: {
      "User-Agent": "Mozilla/5.0 AtlasEditorialES/1.0",
    },
  });

  if (!response.ok) {
    return Response.json(
      {
        ok: false,
        error: "No se pudo leer Google Trends Espana.",
      },
      { status: 502 },
    );
  }

  const xml = await response.text();
  const trends = extractItems(xml)
    .map((item) => scoreTrend(item.title, item.traffic))
    .sort((a, b) => b.score - a.score)
    .slice(0, 25);

  const opportunities = await collectSourceSignals().catch(() => []);

  return Response.json({
    ok: true,
    source: "https://trends.google.com/trending/rss?geo=ES",
    updatedAt: new Date().toISOString(),
    trends,
    opportunities: opportunities.slice(0, 20),
  });
}
