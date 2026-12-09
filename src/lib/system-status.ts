import {
  getAllArticles,
  getAutomationLog,
  getAutomationState,
  getMetrics,
} from "./article-store";
import { blogs } from "./content";
import { dailyLimits } from "./automation";
import { getGeneratedImageStorageStats } from "./generated-image-store";
import { auditMonetization } from "./monetization-audit";

export async function getSystemStatus() {
  const [articles, log, state, metrics, generatedImageStorage] = await Promise.all([
    getAllArticles(),
    getAutomationLog(),
    getAutomationState(),
    getMetrics(),
    getGeneratedImageStorageStats().catch(() => null),
  ]);

  const env = {
    siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
    openai: Boolean(process.env.OPENAI_API_KEY),
    cronSecret: Boolean(process.env.CRON_SECRET),
    adminSecret: Boolean(process.env.ADMIN_SECRET),
    database: Boolean(process.env.DATABASE_URL),
  };

  const warnings = [
    !env.siteUrl ? "Definir NEXT_PUBLIC_SITE_URL antes de indexar." : "",
    !env.openai ? "OPENAI_API_KEY ausente: writer/revisor usam fallback deterministico." : "",
    !env.cronSecret ? "CRON_SECRET ausente: cron de producao nao deve rodar assim." : "",
    !env.adminSecret ? "ADMIN_SECRET ausente: admin fica aberto." : "",
    !env.database ? "DATABASE_URL ausente: storage usa JSON local, nao ideal para serverless." : "",
    generatedImageStorage?.overLimit
      ? "Tabela de imagens geradas acima do limite operacional; compactar para evitar estouro do Supabase."
      : "",
  ].filter(Boolean);

  return {
    env,
    storage: env.database ? "postgres" : "json-local",
    blogs: blogs.length,
    articles: articles.length,
    published: articles.filter((article) => article.status === "published").length,
    quarantine: articles.filter((article) => article.status === "quarantine").length,
    automationRuns: log.length,
    lastRun: log[0] ?? null,
    state,
    dailyLimits,
    generatedImageStorage,
    monetization: auditMonetization(articles),
    metrics: metrics.length,
    readyForProduction:
      env.siteUrl && env.openai && env.cronSecret && env.adminSecret && env.database,
    warnings,
  };
}
