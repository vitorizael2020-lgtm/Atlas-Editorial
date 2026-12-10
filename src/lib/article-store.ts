import { promises as fs } from "node:fs";
import path from "node:path";
import bundledArticlesJson from "../../data/articles.json";
import bundledAutomationLogJson from "../../data/automation-log.json";
import bundledMetricsJson from "../../data/metrics.json";
import { readStoreValue, writeStoreValue } from "./kv-store";
import type {
  Article,
  AutomationRun,
  AutomationState,
  BlogMetric,
  EditorialStatus,
} from "./types";

export const MIN_PUBLISHED_WORDS = 700;

const dataDir = path.join(process.cwd(), "data");
const articlesPath = path.join(dataDir, "articles.json");
const automationLogPath = path.join(dataDir, "automation-log.json");
const automationStatePath = path.join(dataDir, "automation-state.json");
const metricsPath = path.join(dataDir, "metrics.json");

// Bundled copies of the repo JSON files. The Worker isolate has no project
// filesystem, so the fs reads below fail there and these bundled copies are
// the runtime source of truth on Workers. In local Node dev the fs read runs
// first, so edits to data/*.json are picked up without a rebuild.
const bundledArticles = bundledArticlesJson as unknown as Article[];
const bundledAutomationLog = bundledAutomationLogJson as unknown as AutomationRun[];
const bundledMetrics = bundledMetricsJson as unknown as BlogMetric[];

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

export async function getAllArticles(): Promise<Article[]> {
  const stored = await readStoreValue<Article[]>("articles");
  if (stored) return stored;
  try {
    const raw = await fs.readFile(articlesPath, "utf8");
    return JSON.parse(raw) as Article[];
  } catch {
    // No project filesystem (e.g. Cloudflare Workers isolate): use the
    // copy bundled into the worker at build time.
    return bundledArticles;
  }
}

export async function saveAllArticles(articles: Article[]): Promise<void> {
  if (await writeStoreValue("articles", articles)) return;
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(articlesPath, `${JSON.stringify(articles, null, 2)}\n`, "utf8");
}

export async function getAutomationLog(): Promise<AutomationRun[]> {
  const stored = await readStoreValue<AutomationRun[]>("automation-log");
  if (stored) return stored;
  try {
    const raw = await fs.readFile(automationLogPath, "utf8");
    return JSON.parse(raw) as AutomationRun[];
  } catch {
    return bundledAutomationLog;
  }
}

export async function appendAutomationRun(run: AutomationRun): Promise<void> {
  const log = await getAutomationLog();
  if (await writeStoreValue("automation-log", [run, ...log].slice(0, 200))) return;
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(
    automationLogPath,
    `${JSON.stringify([run, ...log].slice(0, 200), null, 2)}\n`,
    "utf8",
  );
}

export async function getAutomationState(): Promise<AutomationState> {
  const today = new Date().toISOString().slice(0, 10);
  const stored = await readStoreValue<AutomationState>("automation-state");
  if (stored) return stored.date === today ? stored : { date: today, counts: {} };
  try {
    const raw = await fs.readFile(automationStatePath, "utf8");
    const state = JSON.parse(raw) as AutomationState;
    return state.date === today ? state : { date: today, counts: {} };
  } catch {
    return { date: today, counts: {} };
  }
}

export async function saveAutomationState(state: AutomationState): Promise<void> {
  if (await writeStoreValue("automation-state", state)) return;
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(
    automationStatePath,
    `${JSON.stringify(state, null, 2)}\n`,
    "utf8",
  );
}

export async function getMetrics(): Promise<BlogMetric[]> {
  const stored = await readStoreValue<BlogMetric[]>("metrics");
  if (stored) return stored;
  try {
    const raw = await fs.readFile(metricsPath, "utf8");
    return JSON.parse(raw) as BlogMetric[];
  } catch {
    return bundledMetrics;
  }
}

export async function saveMetrics(metrics: BlogMetric[]): Promise<void> {
  if (await writeStoreValue("metrics", metrics)) return;
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(metricsPath, `${JSON.stringify(metrics, null, 2)}\n`, "utf8");
}

export async function getArticlesByBlogStore(
  blogSlug: string,
  includeUnpublished = false,
): Promise<Article[]> {
  const all = await getAllArticles();
  return all
    .filter(
      (article) =>
        article.blog === blogSlug &&
        (includeUnpublished || article.status === "published"),
    )
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

export async function getArticleStore(
  blogSlug: string,
  slug: string,
): Promise<Article | undefined> {
  const all = await getAllArticles();
  return all.find(
    (article) =>
      article.blog === blogSlug &&
      article.slug === slug &&
      article.status === "published",
  );
}

export type ArticleInput = {
  blog: string;
  status: EditorialStatus;
  seoTitle: string;
  discoverTitle?: string;
  slug?: string;
  metaDescription: string;
  category: string;
  tags?: string;
  heroImage?: string;
  summary: string;
  content: string;
  faqs?: string;
  sources: string;
  affiliateStore?: string;
  affiliateLabel?: string;
  affiliateUrl?: string;
};

function parseLines(value = "") {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function buildArticleFromInput(input: ArticleInput): Article {
  const now = new Date().toISOString().slice(0, 10);
  const content = input.content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const sources = parseLines(input.sources).map((line) => {
    const [title, publisher, url] = line.split("|").map((part) => part.trim());
    return {
      title: title || "Fuente pendiente",
      publisher: publisher || "Fuente",
      url: url || "https://www.google.com/",
    };
  });
  const faqs = parseLines(input.faqs).map((line) => {
    const [question, answer] = line.split("|").map((part) => part.trim());
    return {
      question: question || "Pregunta pendiente",
      answer: answer || "Respuesta pendiente de revision.",
    };
  });
  const affiliates =
    input.affiliateStore && input.affiliateLabel && input.affiliateUrl
      ? [
          {
            store: input.affiliateStore,
            label: input.affiliateLabel,
            url: input.affiliateUrl,
            note: "Enlace marcado como sponsored/nofollow en la interfaz.",
          },
        ]
      : undefined;

  return {
    slug: input.slug ? slugify(input.slug) : slugify(input.seoTitle),
    blog: input.blog,
    status: input.status,
    seoTitle: input.seoTitle.trim(),
    discoverTitle: (input.discoverTitle || input.seoTitle).trim(),
    metaDescription: input.metaDescription.trim(),
    category: input.category.trim(),
    editorId:
      input.blog === "ia-facil"
        ? "marcos-vega"
        : input.blog === "coche-electrico"
          ? "ana-soler"
          : "lucia-ramos",
    tags: (input.tags ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    publishedAt: now,
    updatedAt: now,
    heroImage:
      input.heroImage?.trim() ||
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1400&q=80",
    summary: input.summary.trim(),
    readMinutes: Math.max(3, Math.ceil(content.join(" ").split(/\s+/).length / 220)),
    content,
    faqs,
    sources,
    affiliates,
    schemaType: faqs.length ? "FAQPage" : affiliates?.length ? "Product" : "Article",
    generatedBy: "human",
    reviewStatus: "pending",
  };
}

export function countArticleWords(article: Pick<Article, "content">) {
  return article.content.join(" ").split(/\s+/).filter(Boolean).length;
}

export function validateArticle(article: Article) {
  const errors: string[] = [];
  if (!article.blog) errors.push("Blog obrigatorio.");
  if (!article.seoTitle || article.seoTitle.length < 18) {
    errors.push("Titulo SEO deve ter pelo menos 18 caracteres.");
  }
  if (!article.metaDescription || article.metaDescription.length < 70) {
    errors.push("Meta description deve ter pelo menos 70 caracteres.");
  }
  if (!article.summary || article.summary.length < 50) {
    errors.push("Resumo deve ter pelo menos 50 caracteres.");
  }
  if (article.content.length < 2) {
    errors.push("Conteudo deve ter pelo menos 2 paragrafos.");
  }
  if (article.sources.length < 1) {
    errors.push("Adicione pelo menos 1 fonte.");
  }
  if (article.status === "published" && article.sources.some((source) => !source.url.startsWith("http"))) {
    errors.push("Artigos publicados precisam de URLs de fonte validas.");
  }
  if (article.status === "published" && countArticleWords(article) < MIN_PUBLISHED_WORDS) {
    errors.push(`Artigos publicados precisam ter pelo menos ${MIN_PUBLISHED_WORDS} palavras.`);
  }
  if (article.status === "published" && article.reviewStatus === "rejected") {
    errors.push("Artigos rejeitados pelo revisor IA nao podem ser publicados.");
  }
  if (
    article.status === "published" &&
    typeof article.reviewScore === "number" &&
    article.reviewScore < 78
  ) {
    errors.push("Score editorial minimo para publicar automaticamente e 78.");
  }
  return errors;
}
