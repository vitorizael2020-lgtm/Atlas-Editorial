import type { Article, SourceSignal } from "./types";

const DEFAULT_RECENT_DAYS = 7;

const stopwords = new Set([
  "a",
  "al",
  "algo",
  "antes",
  "barato",
  "baratos",
  "bien",
  "cada",
  "casi",
  "como",
  "comprar",
  "compensa",
  "con",
  "contra",
  "cuando",
  "de",
  "del",
  "desde",
  "despues",
  "dos",
  "el",
  "en",
  "entre",
  "es",
  "espana",
  "esta",
  "este",
  "esto",
  "guia",
  "hay",
  "la",
  "las",
  "lo",
  "los",
  "mas",
  "mejor",
  "mejores",
  "menos",
  "mira",
  "no",
  "para",
  "parece",
  "pero",
  "por",
  "precio",
  "precios",
  "que",
  "real",
  "revisar",
  "si",
  "sin",
  "sobre",
  "te",
  "un",
  "una",
  "usar",
  "uso",
  "vs",
  "y",
]);

const productAliases: Record<string, string[]> = {
  altavoz: ["altavoz", "altavoces", "speaker", "speakers"],
  auriculares: ["auricular", "auriculares", "earbuds", "headphones", "airpods"],
  bebedero: ["bebedero", "fuente"],
  bicicleta: ["bicicleta", "bicicletas", "bike", "ebike", "e-bike"],
  cargador: ["cargador", "charger"],
  coche: ["coche", "coches", "car", "cars", "ev", "tesla"],
  foco: ["foco", "luz", "lampara", "night", "light"],
  gpu: ["gpu", "rtx", "geforce", "grafica"],
  iphone: ["iphone"],
  monitor: ["monitor", "monitores"],
  movil: ["movil", "moviles", "telefono", "telefonos", "smartphone", "smartphones", "phone"],
  patinete: ["patinete", "patinetes", "scooter"],
  portatil: ["portatil", "portatiles", "laptop", "laptops", "macbook"],
  proyector: ["proyector", "projector"],
  repetidor: ["repetidor", "repetidores", "router", "wifi", "mesh"],
  robot: ["robot", "aspirador", "roborock", "cecotec"],
  ssd: ["ssd", "disco", "storage"],
  tablet: ["tablet", "tablets", "ipad"],
  ventilador: ["ventilador", "ventiladores", "fan"],
};

const genericProductTypes = new Set([
  "coche",
  "gpu",
  "iphone",
  "monitor",
  "movil",
  "portatil",
  "ssd",
  "tablet",
]);

const brandAliases: Record<string, string[]> = {
  apple: ["apple", "iphone", "ipad", "macbook", "airpods"],
  asus: ["asus", "rog"],
  byd: ["byd"],
  cecotec: ["cecotec"],
  hp: ["hp"],
  jbl: ["jbl"],
  lenovo: ["lenovo"],
  lg: ["lg"],
  motorola: ["motorola"],
  nothing: ["nothing"],
  nvidia: ["nvidia", "rtx", "geforce"],
  poco: ["poco"],
  roborock: ["roborock"],
  samsung: ["samsung", "galaxy"],
  sandisk: ["sandisk"],
  sony: ["sony"],
  tesla: ["tesla"],
  xiaomi: ["xiaomi", "redmi"],
};

const qualifierWords = new Set([
  "air",
  "ally",
  "edge",
  "galaxy",
  "highland",
  "max",
  "mini",
  "oled",
  "plus",
  "pro",
  "redmi",
  "rog",
  "s24",
  "s25",
  "t7",
  "ultra",
]);

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensFor(value: string) {
  return normalizeText(value).split(" ").filter(Boolean);
}

function findAlias(tokens: string[], aliases: Record<string, string[]>) {
  const tokenSet = new Set(tokens);
  for (const [canonical, values] of Object.entries(aliases)) {
    if (values.some((value) => tokenSet.has(value))) return canonical;
  }
  return "";
}

function titleText(value: SourceSignal | Article | string) {
  if (typeof value === "string") return value;
  if ("title" in value) return `${value.title} ${value.publisher}`;
  return `${value.seoTitle} ${value.discoverTitle} ${value.summary} ${value.tags.join(" ")}`;
}

function recentEnough(article: Article, referenceDate: Date, recentDays: number) {
  const publishedAt = new Date(article.publishedAt);
  if (Number.isNaN(publishedAt.getTime())) return true;
  const diffDays = Math.abs(referenceDate.getTime() - publishedAt.getTime()) / 86_400_000;
  return diffDays <= recentDays;
}

export function topicSignature(value: SourceSignal | Article | string) {
  const tokens = tokensFor(titleText(value));
  const brand = findAlias(tokens, brandAliases);
  const product = findAlias(tokens, productAliases);
  if (!brand || !product) return "";

  const qualifiers = tokens
    .filter((token) => /^\d{1,4}$/.test(token) || qualifierWords.has(token))
    .filter((token) => token !== "2026" && token !== "2025")
    .slice(0, 3);

  if (genericProductTypes.has(product) && qualifiers.length > 0) {
    return [brand, product, ...qualifiers].join(":");
  }

  return `${brand}:${product}`;
}

export function semanticTokens(value: SourceSignal | Article | string) {
  return [
    ...new Set(
      tokensFor(titleText(value)).filter(
        (token) =>
          token.length > 2 &&
          !/^\d{4}$/.test(token) &&
          !stopwords.has(token),
      ),
    ),
  ];
}

export function tokenSimilarity(a: SourceSignal | Article | string, b: SourceSignal | Article | string) {
  const aTokens = semanticTokens(a);
  const bTokens = semanticTokens(b);
  if (!aTokens.length || !bTokens.length) return 0;

  const bSet = new Set(bTokens);
  const intersection = aTokens.filter((token) => bSet.has(token)).length;
  const union = new Set([...aTokens, ...bTokens]).size;
  return union ? intersection / union : 0;
}

export function findRecentSimilarArticle(
  candidate: SourceSignal | Article,
  articles: Article[],
  {
    recentDays = DEFAULT_RECENT_DAYS,
    similarityThreshold = 0.52,
  }: {
    recentDays?: number;
    similarityThreshold?: number;
  } = {},
) {
  const referenceDate = new Date();
  const candidateBlog = typeof candidate === "string" ? "" : candidate.blog;
  const candidateSignature = topicSignature(candidate);

  for (const article of articles) {
    if (article.status === "quarantine") continue;
    if (candidateBlog && article.blog !== candidateBlog) continue;
    if (!recentEnough(article, referenceDate, recentDays)) continue;

    const articleSignature = topicSignature(article);
    if (candidateSignature && articleSignature && candidateSignature === articleSignature) {
      return {
        article,
        reason: "same_topic_signature",
        score: 1,
      };
    }

    const score = tokenSimilarity(candidate, article);
    if (score >= similarityThreshold) {
      return {
        article,
        reason: "similar_title_tokens",
        score,
      };
    }
  }

  return null;
}

export function recentEditorialMemory(
  articles: Article[],
  blog: string,
  {
    recentDays = DEFAULT_RECENT_DAYS,
    limit = 14,
  }: {
    recentDays?: number;
    limit?: number;
  } = {},
) {
  const referenceDate = new Date();

  return articles
    .filter(
      (article) =>
        article.blog === blog &&
        article.status === "published" &&
        recentEnough(article, referenceDate, recentDays),
    )
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, limit)
    .map((article) => ({
      title: article.seoTitle,
      discoverTitle: article.discoverTitle,
      summary: article.summary,
      signature: topicSignature(article),
      tags: article.tags.slice(0, 5),
    }));
}
