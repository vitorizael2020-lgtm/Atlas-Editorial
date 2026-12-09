import { blogs } from "./content";
import { scoreTrend } from "./trends";
import type { SourceSignal } from "./types";

const feedSources = [
  {
    publisher: "Xataka",
    url: "https://www.xataka.com/tag/seleccion/rss2.xml",
    blog: "chollostech",
    category: "Ofertas",
  },
  {
    publisher: "Compradiccion",
    url: "https://www.compradiccion.com/rss2.xml",
    blog: "chollostech",
    category: "Ofertas",
  },
  {
    publisher: "Chollometro",
    url: "https://www.chollometro.com/rss",
    blog: "chollostech",
    category: "Ofertas",
  },
  {
    publisher: "ADSLZone",
    url: "https://www.adslzone.net/feed/",
    blog: "ia-facil",
    category: "Apps",
  },
  {
    publisher: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
    blog: "ia-facil",
    category: "Apps",
  },
  {
    publisher: "Android Authority",
    url: "https://www.androidauthority.com/feed",
    blog: "ia-facil",
    category: "Apps",
  },
  {
    publisher: "9to5Google",
    url: "https://9to5google.com/feed/",
    blog: "ia-facil",
    category: "Apps",
  },
  {
    publisher: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/index",
    blog: "ia-facil",
    category: "IA",
  },
  {
    publisher: "TechRadar",
    url: "https://www.techradar.com/rss",
    blog: "chollostech",
    category: "Ofertas",
  },
  {
    publisher: "Tom's Hardware",
    url: "https://www.tomshardware.com/feeds/all",
    blog: "chollostech",
    category: "Componentes",
  },
  {
    publisher: "Motorpasion",
    url: "https://www.motorpasion.com/rss2.xml",
    blog: "coche-electrico",
    category: "Modelos",
  },
  {
    publisher: "Electrek",
    url: "https://electrek.co/feed/",
    blog: "coche-electrico",
    category: "Modelos",
  },
  {
    publisher: "InsideEVs",
    url: "https://insideevs.com/rss/articles/all/",
    blog: "coche-electrico",
    category: "Modelos",
  },
];

const SOURCE_TIMEOUT_MS = 3_500;

async function fetchWithTimeout(url: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function stripTags(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export function repairMojibake(value: string) {
  if (/[â�]/.test(value)) {
    try {
      return Buffer.from(value, "latin1").toString("utf8");
    } catch {
      return value;
    }
  }
  if (!/[ÃÂâ]/.test(value)) return value;
  try {
    return Buffer.from(value, "latin1").toString("utf8");
  } catch {
    return value;
  }
}

function repairMojibakeStrict(value: string) {
  let repaired = repairMojibake(value);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (!/[ÃÂâ]/.test(repaired)) break;
    try {
      repaired = Buffer.from(repaired, "latin1").toString("utf8");
    } catch {
      return value;
    }
  }
  return repaired;
}

function decodeXml(value: string) {
  return repairMojibakeStrict(value)
    .replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractTag(block: string, tag: string) {
  const match = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i").exec(block);
  return match ? stripTags(decodeXml(match[1])) : "";
}

function extractRssItems(xml: string) {
  const items: { title: string; url: string }[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = extractTag(block, "title");
    const url = extractTag(block, "link");
    if (title) items.push({ title, url });
  }

  return items;
}

function signalId(title: string, publisher: string) {
  return `${publisher}-${title}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 110);
}

export function relevanceForBlog(title: string, blog: string) {
  const normalized = title.toLowerCase();
  if (/(how to watch|live stream|grand prix|formula 1|formula1|\bf1\b)/i.test(normalized)) {
    return false;
  }
  if (/(navy|militar|defensa|guerra|submarin|mina naval|drones submarinos|vigilancia maritima)/i.test(normalized)) {
    return false;
  }
  if (blog === "chollostech") {
    return /(oferta|chollo|precio|amazon|pccomponentes|mediamarkt|xiaomi|poco|iphone|portatil|rtx|ssd|smart tv|monitor|tablet|kindle|airpods|auriculares|gaming|deal|deals|price|discount|sale|phone|smartphone|laptop|gpu|graphics|headphones|earbuds|smartwatch|watch|mac mini|ram|memory|storage|temu|aliexpress)/i.test(
      normalized,
    );
  }
  if (blog === "ia-facil") {
    return /(ia|ai|artificial intelligence|chatgpt|gemini|claude|copilot|app|apps|android|windows|google|microsoft|movil|smart tv|herramienta|software|tool|assistant|productivity|privacy|youtube|notion|word|office|experimental)/i.test(
      normalized,
    );
  }
  if (blog === "coche-electrico") {
    return /(coche electrico|coches electricos|electrico|electric|ev|bateria|battery|autonomia|range|carga|charging|charge|tesla|byd|rivian|kia|hyundai|xpeng|hibrido|hybrid|gasolina|plug-in|enchufa|kw|kwh|e-bike|scooter|semi|contamina)/i.test(
      normalized,
    );
  }
  return true;
}

export async function collectGoogleTrendSignals(): Promise<SourceSignal[]> {
  try {
    const response = await fetchWithTimeout("https://trends.google.com/trending/rss?geo=ES", {
      next: { revalidate: 1800 },
      headers: { "User-Agent": "Mozilla/5.0 AtlasEditorialES/1.0" },
    });
    if (!response.ok) return [];
    const xml = await response.text();
    const trafficRegex = /<ht:approx_traffic>(.*?)<\/ht:approx_traffic>/;

    return extractRssItems(xml).slice(0, 20).map((item) => {
      const block = xml.includes(item.title)
        ? xml.slice(Math.max(0, xml.indexOf(item.title) - 500), xml.indexOf(item.title) + 500)
        : "";
      const traffic = trafficRegex.exec(block)?.[1] ?? "0";
      const trend = scoreTrend(item.title, traffic);
      const blog = blogs.find((candidate) => candidate.slug === trend.suggestedBlog);
      const relevant = relevanceForBlog(item.title, trend.suggestedBlog);
      return {
        id: signalId(item.title, "Google Trends"),
        title: item.title,
        url: item.url || "https://trends.google.com/trending?geo=ES&hl=es",
        publisher: "Google Trends ES",
        blog: trend.suggestedBlog,
        category: blog?.categories[0] ?? "General",
        traffic,
        score: trend.score + (relevant ? 10 : -30),
        reason: relevant ? trend.angle : `Descartable: tendencia debil para ${trend.suggestedBlog}.`,
        capturedAt: new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function collectFeedSignals(): Promise<SourceSignal[]> {
  const results = await Promise.allSettled(
    feedSources.map(async (source) => {
      const response = await fetchWithTimeout(source.url, {
        next: { revalidate: 1800 },
        headers: { "User-Agent": "Mozilla/5.0 AtlasEditorialES/1.0" },
      });
      if (!response.ok) return [];
      const xml = await response.text();
      return extractRssItems(xml).slice(0, 8).map((item) => {
        const trend = scoreTrend(item.title, "500");
        const relevant = relevanceForBlog(item.title, source.blog);
        const score =
          trend.score +
          (item.title.toLowerCase().includes("oferta") ? 20 : 0) +
          (source.blog === "chollostech" ? 12 : 6) +
          (relevant ? 12 : -35);
        return {
          id: signalId(item.title, source.publisher),
          title: item.title,
          url: item.url || source.url,
          publisher: source.publisher,
          blog: source.blog,
          category: source.category,
          score,
          reason: relevant
            ? `Fuente ${source.publisher} alineada con ${source.blog}.`
            : `Descartable: fuente conocida, pero tema debil para ${source.blog}.`,
          capturedAt: new Date().toISOString(),
        };
      });
    }),
  );

  return results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );
}

export async function collectSourceSignals() {
  const [trends, feeds] = await Promise.all([
    collectGoogleTrendSignals(),
    collectFeedSignals(),
  ]);
  const unique = new Map<string, SourceSignal>();
  for (const signal of [...trends, ...feeds]) {
    if (!unique.has(signal.id)) unique.set(signal.id, signal);
  }

  return [...unique.values()]
    .filter((signal) => signal.score >= 24 && relevanceForBlog(signal.title, signal.blog))
    .sort((a, b) => b.score - a.score);
}
