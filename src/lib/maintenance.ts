import {
  getAllArticles,
  saveAllArticles,
  slugify,
  validateArticle,
} from "./article-store";
import { applyReview, reviewArticle } from "./ai-reviewer";
import { buildBuyingOptions, hasPurchaseIntent } from "./buying-options";
import { scoreProductPickCandidate } from "./monetization-audit";
import { relevanceForBlog, repairMojibake } from "./source-monitor";
import type { Article } from "./types";

function repairValue<T>(value: T): T {
  if (typeof value === "string") return repairMojibake(value) as T;
  if (Array.isArray(value)) return value.map(repairValue) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, repairValue(child)]),
    ) as T;
  }
  return value;
}

function hasWeakNicheFit(article: Article) {
  const text = [
    article.seoTitle,
    article.discoverTitle,
    article.summary,
    ...article.sources.map((source) => source.title),
  ].join(" ");
  return article.generatedBy === "ai" && !relevanceForBlog(text, article.blog);
}

function tightenArticle(article: Article): Article {
  const repaired = repairValue(article);
  return {
    ...repaired,
    slug: slugify(repaired.seoTitle),
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export async function auditExistingArticles() {
  const articles = await getAllArticles();
  const audited: Article[] = [];
  const changes: string[] = [];

  for (const article of articles) {
    let next = tightenArticle(article);

    if (hasWeakNicheFit(next)) {
      next = {
        ...next,
        status: "quarantine",
        reviewStatus: "rejected",
        reviewScore: Math.min(next.reviewScore ?? 60, 45),
        reviewNotes: [
          ...(next.reviewNotes ?? []),
          "Auditoria: tema fora do nicho principal do blog.",
        ],
      };
      changes.push(`${next.blog}/${next.slug}: quarentena por baixa aderencia ao nicho.`);
      audited.push(next);
      continue;
    }

    const validationErrors = validateArticle(next);
    if (next.status === "published" && validationErrors.length) {
      next = {
        ...next,
        status: "quarantine",
        reviewStatus: "rejected",
        reviewScore: Math.min(next.reviewScore ?? 60, 50),
        reviewNotes: [...(next.reviewNotes ?? []), ...validationErrors],
      };
      changes.push(`${next.blog}/${next.slug}: quarentena por validacao.`);
      audited.push(next);
      continue;
    }

    if (next.generatedBy === "ai") {
      const review = await reviewArticle(next);
      const reviewed = applyReview({ ...next, status: "ai_review" }, review);
      next = {
        ...reviewed,
        status: reviewed.status === "published" ? "published" : "quarantine",
      };
      if (next.status !== article.status || next.reviewScore !== article.reviewScore) {
        changes.push(`${next.blog}/${next.slug}: revisado novamente (${next.status}).`);
      }
    }

    audited.push(next);
  }

  await saveAllArticles(audited);

  return {
    audited: audited.length,
    published: audited.filter((article) => article.status === "published").length,
    quarantine: audited.filter((article) => article.status === "quarantine").length,
    changes,
  };
}

export async function backfillProductPicks({
  max = 20,
  blog = "chollostech",
  minScore = 50,
}: {
  max?: number;
  blog?: string;
  minScore?: number;
} = {}) {
  const articles = await getAllArticles();
  const candidates = articles
    .filter((article) => article.status === "published")
    .filter((article) => article.blog === blog)
    .filter((article) => hasPurchaseIntent(article))
    .filter((article) => !article.productPicks?.length)
    .map((article) => ({
      article,
      options: buildBuyingOptions(article),
      score: scoreProductPickCandidate(article),
    }))
    .filter((candidate) => candidate.score >= minScore)
    .filter((candidate) => candidate.options.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, max));

  const changed = new Map(
    candidates.map(({ article, options, score }) => [
      `${article.blog}/${article.slug}`,
      {
        article: {
          ...article,
          productPicks: options.slice(0, 4),
          updatedAt: new Date().toISOString().slice(0, 10),
        } satisfies Article,
        score,
      },
    ]),
  );

  if (!changed.size) {
    return { updated: 0, changes: [] as { path: string; title: string; score: number }[] };
  }

  const nextArticles = articles.map((article) => {
    const key = `${article.blog}/${article.slug}`;
    return changed.get(key)?.article ?? article;
  });

  await saveAllArticles(nextArticles);

  return {
    updated: changed.size,
    changes: [...changed.entries()].map(([path, { article, score }]) => ({
      path,
      title: article.seoTitle,
      score,
    })),
  };
}

export async function cleanupWeakProductPicks({
  blog = "chollostech",
  minScore = 50,
}: {
  blog?: string;
  minScore?: number;
} = {}) {
  const articles = await getAllArticles();
  const changes: { path: string; title: string; score: number }[] = [];
  const nextArticles = articles.map((article) => {
    if (article.status !== "published" || article.blog !== blog || !article.productPicks?.length) {
      return article;
    }
    const score = scoreProductPickCandidate(article);
    if (score >= minScore) return article;
    changes.push({
      path: `${article.blog}/${article.slug}`,
      title: article.seoTitle,
      score,
    });
    return {
      ...article,
      productPicks: undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    } satisfies Article;
  });

  if (changes.length) await saveAllArticles(nextArticles);

  return {
    removed: changes.length,
    changes,
  };
}
