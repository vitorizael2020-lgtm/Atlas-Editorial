import type { EditorialIdea } from "./types";
import { blogs, getIdeaScore } from "./content";

export type TrendItem = {
  title: string;
  traffic: string;
  source?: string;
  score: number;
  suggestedBlog: string;
  angle: string;
};

const commercialTerms = [
  "oferta",
  "precio",
  "amazon",
  "xiaomi",
  "poco",
  "portatil",
  "rtx",
  "ssd",
  "smart tv",
  "iphone",
  "electrico",
  "gemini",
  "chatgpt",
  "ia",
  "ai",
  "deal",
  "deals",
  "price",
  "discount",
  "phone",
  "smartphone",
  "laptop",
  "gpu",
  "tablet",
  "android",
  "windows",
  "electric",
  "ev",
  "battery",
  "charging",
  "range",
];

export function scoreTrend(title: string, traffic = "0"): TrendItem {
  const normalized = title.toLowerCase();
  const approx = Number.parseInt(traffic.replace(/\D/g, ""), 10) || 0;
  const commercialScore = commercialTerms.reduce(
    (sum, term) => sum + (normalized.includes(term) ? 10 : 0),
    0,
  );
  const volumeScore = Math.min(30, Math.floor(approx / 100));

  let suggestedBlog = "ia-facil";
  if (/(xiaomi|poco|amazon|portatil|rtx|ssd|smart tv|iphone|oferta|precio|deal|deals|price|discount|phone|smartphone|laptop|gpu|tablet|monitor|smartwatch|headphones|earbuds)/i.test(title)) {
    suggestedBlog = "chollostech";
  }
  if (/(coche|electrico|autonomia|carga|tesla|byd|electric|ev|battery|charging|range|rivian|kia|hyundai|xpeng)/i.test(title)) {
    suggestedBlog = "coche-electrico";
  }

  const blog = blogs.find((item) => item.slug === suggestedBlog);
  return {
    title,
    traffic,
    suggestedBlog,
    source: "Google Trends ES",
    score: commercialScore + volumeScore + (blog?.priority === "alta" ? 8 : 4),
    angle:
      suggestedBlog === "chollostech"
        ? "Convertir en guia de compra u oferta verificable con tiendas espanolas."
        : suggestedBlog === "coche-electrico"
          ? "Explicar coste real, autonomia o impacto para conductores en Espana."
          : "Convertir en tutorial practico con pasos, ejemplos y limitaciones.",
  };
}

export function rankIdeas(ideas: EditorialIdea[]) {
  return [...ideas].sort((a, b) => getIdeaScore(b) - getIdeaScore(a));
}
