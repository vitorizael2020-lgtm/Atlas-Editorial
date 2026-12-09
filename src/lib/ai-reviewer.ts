import { countArticleWords, MIN_PUBLISHED_WORDS, validateArticle } from "./article-store";
import type { Article, ReviewResult } from "./types";

const boringWords = ["interesante", "innovador", "revolucionario", "muy importante"];
const clickbaitWords = ["no vas a creer", "brutal", "increible", "secreto", "nadie"];
const OPENAI_TIMEOUT_MS = 12_000;
const MAX_BORING_SCORE = 45;
const MAX_FACTUAL_RISK = 55;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = OPENAI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function includesAny(text: string, words: string[]) {
  const normalized = normalizeForChecks(text);
  return words.some((word) => normalized.includes(word));
}

export function deterministicReview(article: Article): ReviewResult {
  const errors = validateArticle(article);
  const rawText = `${article.seoTitle} ${article.summary} ${article.content.join(" ")}`;
  const text = normalizeForChecks(rawText);
  const wordCount = countArticleWords(article);
  const hasSpain = /espana|espanol|euros|tiendas espanolas|conductores/i.test(text);
  const hasAction = /comparar|revisar|calcular|conviene|antes de|recomendacion/i.test(text);
  const hasAffiliateDisclosure =
    !article.affiliates?.length ||
    article.affiliates.every((item) => /afiliado|sponsored|enlace/i.test(item.note));

  let overallScore = 64;
  if (!errors.length) overallScore += 10;
  if (article.sources.length >= 1) overallScore += 8;
  if (article.sources.length >= 2) overallScore += 4;
  if (hasSpain) overallScore += 8;
  if (hasAction) overallScore += 7;
  if (wordCount >= MIN_PUBLISHED_WORDS) overallScore += 8;
  else if (wordCount >= 500) overallScore += 3;
  if (article.faqs.length) overallScore += 4;
  if (hasAffiliateDisclosure) overallScore += 3;

  const boringScore =
    45 -
    (hasAction ? 18 : 0) -
    (hasSpain ? 8 : 0) +
    (includesAny(text, boringWords) ? 12 : 0);
  const clickbaitRisk =
    includesAny(article.discoverTitle, clickbaitWords) ||
    includesAny(article.seoTitle, clickbaitWords)
      ? 65
      : article.discoverTitle.length > 88
        ? 42
        : 18;
  const factualRisk =
    article.sources.length === 0 ? 80 : /garantizado|seguro que|siempre/i.test(text) ? 55 : 24;

  const notes = [
    ...errors,
    hasSpain ? "Inclui contexto local para Espana." : "Falta contexto local claro para Espana.",
    hasAction ? "Traz passos ou criterios praticos." : "Precisa de recomendacao mais pratica.",
    wordCount >= MIN_PUBLISHED_WORDS
      ? `Extensao suficiente para publicacao: ${wordCount} palavras.`
      : `Texto curto para AdSense/SEO: ${wordCount} palavras; minimo interno ${MIN_PUBLISHED_WORDS}.`,
    hasAffiliateDisclosure
      ? "Divulgacao de afiliados adequada."
      : "Notas de afiliado precisam indicar sponsored/nofollow.",
  ];

  const decision =
    wordCount < MIN_PUBLISHED_WORDS
      ? "rewrite"
      : overallScore >= 78 &&
          boringScore <= MAX_BORING_SCORE &&
          clickbaitRisk <= 35 &&
          factualRisk <= MAX_FACTUAL_RISK
      ? "approve"
      : overallScore >= 66 && factualRisk <= 55
        ? "rewrite"
        : "reject";

  return {
    overallScore: Math.max(0, Math.min(100, overallScore)),
    boringScore: Math.max(0, Math.min(100, boringScore)),
    clickbaitRisk,
    factualRisk,
    decision,
    notes,
  };
}

function extractTextFromOpenAI(data: unknown) {
  const maybe = data as { output_text?: string; output?: { content?: { text?: string }[] }[] };
  if (maybe.output_text) return maybe.output_text;
  return maybe.output
    ?.flatMap((item) => item.content ?? [])
    .map((item) => item.text ?? "")
    .join("\n");
}

function uniqueModels(models: (string | undefined)[]) {
  return [...new Set(models.filter(Boolean).map((model) => model!.trim()).filter(Boolean))];
}

function reviewerModels() {
  return uniqueModels([
    process.env.OPENAI_REVIEW_MODEL ?? "gpt-4o-mini",
    process.env.OPENAI_REVIEW_FALLBACK_MODEL ?? "gpt-5.4-mini",
    process.env.OPENAI_FALLBACK_MODEL,
  ]);
}

async function requestReviewerJson(prompt: string) {
  let lastError = "";

  for (const model of reviewerModels()) {
    try {
      const response = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_completion_tokens: 700,
          response_format: { type: "json_object" },
        }),
      });

      const text = await response.text();
      if (!response.ok) {
        lastError = `${model} falhou (${response.status}): ${text.slice(0, 180)}`;
        continue;
      }

      const data = JSON.parse(text);
      return data.choices?.[0]?.message?.content ?? extractTextFromOpenAI(data) ?? "";
    } catch (error) {
      lastError = `${model} falhou: ${error instanceof Error ? error.message : "erro desconhecido"}`;
    }
  }

  console.warn(lastError || "Todos os modelos de revisao falharam.");
  return "";
}

function normalizeScore(value: unknown, fallback: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const normalized = parsed > 0 && parsed <= 10 ? parsed * 10 : parsed;
  return Math.max(0, Math.min(100, Math.round(normalized)));
}

function normalizeDecision(value: unknown): ReviewResult["decision"] | undefined {
  return value === "approve" || value === "rewrite" || value === "reject" ? value : undefined;
}

function normalizeForChecks(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function normalizeAiReview(input: unknown, fallback: ReviewResult): ReviewResult {
  const parsed = (input ?? {}) as Partial<ReviewResult>;
  const aiOverallScore = normalizeScore(parsed.overallScore, fallback.overallScore);
  const aiBoringScore = normalizeScore(parsed.boringScore, fallback.boringScore);
  const aiClickbaitRisk = normalizeScore(parsed.clickbaitRisk, fallback.clickbaitRisk);
  const aiFactualRisk = normalizeScore(parsed.factualRisk, fallback.factualRisk);
  const overallScore = Math.max(aiOverallScore, fallback.overallScore);
  const boringScore = Math.min(aiBoringScore, fallback.boringScore);
  const clickbaitRisk = Math.max(aiClickbaitRisk, fallback.clickbaitRisk);
  const factualRisk = Math.max(aiFactualRisk, fallback.factualRisk);
  const decision =
    normalizeDecision(parsed.decision) ??
    (overallScore >= 78 &&
    boringScore <= MAX_BORING_SCORE &&
    clickbaitRisk <= 35 &&
    factualRisk <= MAX_FACTUAL_RISK
      ? "approve"
      : overallScore >= 66 && factualRisk <= 55
        ? "rewrite"
        : "reject");

  return {
    overallScore,
    boringScore,
    clickbaitRisk,
    factualRisk,
    decision,
    notes: Array.isArray(parsed.notes) && parsed.notes.length ? parsed.notes : fallback.notes,
  };
}

export async function reviewArticle(article: Article): Promise<ReviewResult> {
  const fallback = deterministicReview(article);
  if (!process.env.OPENAI_API_KEY) return fallback;

  const prompt = `Evalua este articulo para publicacion automatica en un blog de Espana.
Devuelve SOLO JSON con: overallScore, boringScore, clickbaitRisk, factualRisk, decision(approve|rewrite|reject), notes(array).
Criterios: util, claro, no aburrido, no clickbait, fuentes, contexto local, bajo riesgo factual.
Articulo: ${JSON.stringify({
    title: article.seoTitle,
    discoverTitle: article.discoverTitle,
    meta: article.metaDescription,
    summary: article.summary,
    content: article.content,
    sources: article.sources,
  })}`;

  try {
    const text = await requestReviewerJson(prompt);
    if (!text) return fallback;
    const match = /\{[\s\S]*\}/.exec(text);
    if (!match) return fallback;
    return normalizeAiReview(JSON.parse(match[0]), fallback);
  } catch {
    return fallback;
  }
}

export function applyReview(article: Article, review: ReviewResult): Article {
  const wordCount = countArticleWords(article);
  const approved =
    review.overallScore >= 78 &&
    review.boringScore <= MAX_BORING_SCORE &&
    review.clickbaitRisk <= 35 &&
    review.factualRisk <= MAX_FACTUAL_RISK &&
    article.sources.length >= 1 &&
    article.content.length >= 2 &&
    wordCount >= MIN_PUBLISHED_WORDS &&
    article.metaDescription.length >= 70 &&
    article.seoTitle.length >= 18;

  return {
    ...article,
    status: approved ? "published" : "quarantine",
    reviewScore: review.overallScore,
    reviewNotes: review.notes,
    reviewStatus: approved ? "approved" : "rejected",
    qualityChecklist: {
      hasSources: article.sources.length >= 1,
      hasLocalContext: /espana|euros|espanol|tiendas espanolas/i.test(
        normalizeForChecks(`${article.summary} ${article.content.join(" ")}`),
      ),
      hasAffiliateDisclosure:
        !article.affiliates?.length ||
        article.affiliates.every((item) => /afiliado|sponsored|enlace/i.test(item.note)),
      isUseful: review.overallScore >= 78,
      isNotClickbait: review.clickbaitRisk <= 35,
      isNotBoring: review.boringScore <= MAX_BORING_SCORE,
    },
  };
}
