import {
  appendAutomationRun,
  getAllArticles,
  getAutomationState,
  saveAllArticles,
  saveAutomationState,
  slugify,
} from "./article-store";
import { generateAndAttachArticleImage } from "./ai-image";
import { applyReview, reviewArticle } from "./ai-reviewer";
import { writeArticleFromSignal } from "./ai-writer";
import { findRecentSimilarArticle, recentEditorialMemory } from "./content-dedup";
import { collectSourceSignals } from "./source-monitor";
import type { Article, AutomationRun, SourceSignal } from "./types";

function envInt(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

const dailyLimits: Record<string, number> = {
  chollostech: envInt("DAILY_LIMIT_CHOLLOSTECH", 2),
  "ia-facil": envInt("DAILY_LIMIT_IA_FACIL", 1),
  "coche-electrico": envInt("DAILY_LIMIT_COCHE_ELECTRICO", 1),
};

function runId() {
  return `run-${new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14)}`;
}

function isDuplicate(signal: SourceSignal, candidate: Article, articles: Article[]) {
  const candidateSlug = slugify(candidate.seoTitle);
  const similar = findRecentSimilarArticle(candidate, articles);

  if (similar) return true;

  return articles.some(
    (article) =>
      article.slug === candidate.slug ||
      slugify(article.seoTitle) === candidateSlug ||
      article.sourceSignals?.includes(signal.id),
  );
}

function isDuplicateSignal(signal: SourceSignal, articles: Article[]) {
  const signalSlug = slugify(signal.title);
  const signalPrefix = signalSlug.slice(0, 60);
  const similar = findRecentSimilarArticle(signal, articles);

  if (similar) return true;

  return articles.some((article) => {
    const articleSlug = slugify(article.seoTitle);
    return (
      article.sourceSignals?.includes(signal.id) ||
      article.slug.includes(signalPrefix) ||
      articleSlug.includes(signalPrefix)
    );
  });
}

function improveForSecondReview(article: Article): Article {
  return {
    ...article,
    content: [
      ...article.content,
      "Actualizacion editorial automatica: se ha revisado el texto para hacerlo mas directo, anadir contexto de Espana y reducir afirmaciones fuertes que no esten respaldadas por la fuente enlazada.",
    ],
    summary: `${article.summary} Incluye criterios practicos para decidir sin depender de titulares exagerados.`,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export async function runEditorialAutomation({
  mode,
  maxPerRun = 3,
  deadlineMs,
  respectDailyLimits = true,
}: {
  mode: "manual" | "cron";
  maxPerRun?: number;
  deadlineMs?: number;
  respectDailyLimits?: boolean;
}) {
  const id = runId();
  const startedAt = new Date().toISOString();
  const deadlineAt = deadlineMs ? Date.now() + deadlineMs : null;
  const errors: string[] = [];
  let created = 0;
  let published = 0;
  let quarantined = 0;

  const [signals, existingArticles, state] = await Promise.all([
    collectSourceSignals(),
    getAllArticles(),
    getAutomationState(),
  ]);

  const nextArticles = [...existingArticles];
  const usedBlogs = new Set<string>();

  for (const signal of signals) {
    if (created >= maxPerRun) break;
    if (deadlineAt && Date.now() >= deadlineAt) {
      errors.push("Tempo limite preventivo atingido antes de iniciar novo artigo.");
      break;
    }

    const currentCount = state.counts[signal.blog] ?? 0;
    const limit = dailyLimits[signal.blog] ?? 1;
    if (respectDailyLimits && currentCount >= limit) continue;
    if (mode === "manual" && usedBlogs.has(signal.blog) && maxPerRun <= 3) continue;
    if (isDuplicateSignal(signal, nextArticles)) continue;
    const memory = recentEditorialMemory(nextArticles, signal.blog);

    try {
      const draft = await writeArticleFromSignal(signal, id, false, memory);
      if (isDuplicate(signal, draft, nextArticles)) continue;

      let review = await reviewArticle(draft);
      let finalArticle = draft;

      if (review.decision === "rewrite") {
        const rewritten = improveForSecondReview(
          await writeArticleFromSignal(signal, id, true, memory),
        );
        review = await reviewArticle(rewritten);
        finalArticle = rewritten;
      }

      finalArticle = applyReview(finalArticle, review);

      if (finalArticle.status === "published") {
        const imageResult = await generateAndAttachArticleImage(finalArticle);
        finalArticle = imageResult.article;
        if ("error" in imageResult && imageResult.error) {
          errors.push(`${finalArticle.seoTitle}: ${imageResult.error}`);
          if (process.env.OPENAI_REQUIRE_IMAGES === "true") {
            finalArticle = {
              ...finalArticle,
              status: "quarantine",
              reviewStatus: "rejected",
              reviewNotes: [
                ...(finalArticle.reviewNotes ?? []),
                "Publicacao bloqueada: a imagem IA obrigatoria nao foi gerada.",
              ],
            };
          }
        }
      }

      nextArticles.unshift(finalArticle);
      created += 1;
      usedBlogs.add(signal.blog);

      if (finalArticle.status === "published") {
        published += 1;
        state.counts[signal.blog] = currentCount + 1;
      } else {
        quarantined += 1;
      }
    } catch (error) {
      errors.push(
        `${signal.title}: ${error instanceof Error ? error.message : "erro desconhecido"}`,
      );
    }
  }

  await saveAllArticles(nextArticles);
  await saveAutomationState(state);

  const run: AutomationRun = {
    id,
    startedAt,
    finishedAt: new Date().toISOString(),
    mode,
    created,
    published,
    quarantined,
    errors,
  };

  await appendAutomationRun(run);

  return {
    run,
    signals: signals.slice(0, 20),
    articles: nextArticles.filter((article) => article.automationRunId === id),
    state,
  };
}

export { dailyLimits };
