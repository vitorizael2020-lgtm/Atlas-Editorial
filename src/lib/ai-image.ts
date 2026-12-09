import {
  getGeneratedImageStorageStats,
  saveGeneratedArticleImage,
} from "./generated-image-store";
import type { Article } from "./types";

const IMAGE_TIMEOUT_MS = 120_000;
const permissionErrorPattern = /(must be verified|not have access|does not have access|permission|forbidden)/i;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = IMAGE_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function imagePromptForArticle(article: Article) {
  const blogContext =
    article.blog === "coche-electrico"
      ? "Spanish electric mobility editorial photography: electric cars, charging points, urban driving, garages, practical ownership context."
      : article.blog === "ia-facil"
        ? "Spanish practical AI editorial photography: realistic desk, laptop, phone, notes, productivity workflow, subtle technology mood."
        : "Spanish consumer technology editorial photography: useful gadgets, home office, devices, shopping decision context, practical product comparison.";

  return `Use case: photorealistic-natural
Asset type: editorial cover image for a Spanish blog article
Article title: ${article.seoTitle}
Article summary: ${article.summary}
Blog context: ${blogContext}
Category: ${article.category}
Tags: ${article.tags.join(", ")}
Scene/backdrop: realistic Spain-oriented consumer context, natural light, modern home, office, city, road or shop-like environment depending on the article.
Subject: represent the concrete article topic visually, using objects and setting that match the title. If the article is about WiFi, show mesh routers; if about electric cars, show an electric car or charger; if about AI tools, show a realistic work/study setup; if about tech deals, show the relevant device category.
Style/medium: premium magazine photography, realistic, clean, trustworthy, not illustration, not 3D render.
Composition/framing: horizontal landscape image, 1536x1024, strong subject, enough clean margins for responsive cropping, no text overlays.
Lighting/mood: natural daylight or polished editorial lighting, practical and credible, not dramatic.
Constraints: no readable text, no logos, no watermarks, no brand marks, no fake UI, no people posing, no hands as the main subject, no exaggerated glow, no sci-fi look.
Avoid: generic laptop-only stock photo unless the article is specifically about laptop work, random luxury cars for non-luxury EV articles, misleading product categories, brands or logos that imply endorsement.`;
}

async function requestImage({
  article,
  model,
  size,
  quality,
  outputFormat,
  outputCompression,
  prompt,
}: {
  article: Article;
  model: string;
  size: string;
  quality: string;
  outputFormat: string;
  outputCompression: number;
  prompt: string;
}) {
  const response = await fetchWithTimeout("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt,
      size,
      quality,
      output_format: outputFormat,
      output_compression: outputCompression,
    }),
  });

  const text = await response.text();
  if (!response.ok) {
    return {
      ok: false as const,
      status: response.status,
      text,
      permissionBlocked: response.status === 403 || permissionErrorPattern.test(text),
    };
  }

  const data = JSON.parse(text) as { data?: { b64_json?: string }[] };
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) {
    return {
      ok: false as const,
      status: 200,
      text: "Imagem IA nao retornou b64_json.",
      permissionBlocked: false,
    };
  }

  const saved = await saveGeneratedArticleImage({
    blog: article.blog,
    slug: article.slug,
    contentType: `image/${outputFormat}`,
    data: Buffer.from(b64, "base64"),
    model,
    size,
    quality,
    prompt,
  });

  if (!saved) {
    return {
      ok: false as const,
      status: 500,
      text: "Imagem IA gerada, mas nao foi salva no banco.",
      permissionBlocked: false,
    };
  }

  return { ok: true as const, model };
}

export async function generateAndAttachArticleImage(article: Article) {
  if (process.env.OPENAI_GENERATE_IMAGES !== "true") {
    return { article, skipped: true as const };
  }
  if (!process.env.OPENAI_API_KEY) {
    return { article, error: "OPENAI_API_KEY ausente para gerar imagem IA." };
  }
  if (!process.env.DATABASE_URL) {
    return { article, error: "DATABASE_URL ausente para salvar imagem IA." };
  }

  const storageStats = await getGeneratedImageStorageStats();
  if (storageStats?.overLimit) {
    return {
      article,
      skipped: true as const,
      reason: "Limite de armazenamento de imagens geradas atingido.",
    };
  }

  const primaryModel = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2";
  const fallbackModel = process.env.OPENAI_IMAGE_FALLBACK_MODEL ?? "gpt-image-1-mini";
  const size = process.env.OPENAI_IMAGE_SIZE ?? "1536x1024";
  const quality = process.env.OPENAI_IMAGE_QUALITY ?? "medium";
  const outputFormat = process.env.OPENAI_IMAGE_OUTPUT_FORMAT ?? "webp";
  const outputCompression = Number(process.env.OPENAI_IMAGE_OUTPUT_COMPRESSION ?? 82);
  const prompt = imagePromptForArticle(article);

  try {
    const primary = await requestImage({
      article,
      model: primaryModel,
      size,
      quality,
      outputFormat,
      outputCompression,
      prompt,
    });

    let result = primary;
    if (!primary.ok && primary.permissionBlocked && fallbackModel && fallbackModel !== primaryModel) {
      result = await requestImage({
        article,
        model: fallbackModel,
        size,
        quality,
        outputFormat,
        outputCompression,
        prompt,
      });
    }

    if (!result.ok) {
      return {
        article,
        error: `Imagem IA falhou (${result.status}): ${result.text.slice(0, 300)}`,
      };
    }

    return {
      article: {
        ...article,
        heroImage: `/api/generated-images/${article.blog}/${article.slug}`,
      },
      generated: true as const,
      model: result.model,
      usedFallback: result.model !== primaryModel,
    };
  } catch (error) {
    return {
      article,
      error: `Imagem IA falhou: ${error instanceof Error ? error.message : "erro desconhecido"}`,
    };
  }
}
