import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AutomationPanel } from "@/components/admin/AutomationPanel";
import { ArticleManager } from "@/components/admin/ArticleManager";
import { MetricsPanel } from "@/components/admin/MetricsPanel";
import { SystemStatusPanel } from "@/components/admin/SystemStatusPanel";
import {
  getAllArticles,
  getAutomationLog,
  getAutomationState,
  getMetrics,
} from "@/lib/article-store";
import { blogs, editorialIdeas, getIdeaScore } from "@/lib/content";
import { collectSourceSignals } from "@/lib/source-monitor";
import { getSystemStatus } from "@/lib/system-status";
import { isAdminCookieAuthorized } from "@/lib/auth";
import { rankIdeas } from "@/lib/trends";

export const metadata = {
  title: "Painel editorial",
  description: "Cockpit para operar a rede de blogs automatizada.",
};

const statuses = [
  ["idea", "Ideia"],
  ["draft", "Rascunho"],
  ["ai_review", "Revisao IA"],
  ["approved", "Aprovado"],
  ["published", "Publicado"],
  ["quarantine", "Quarentena"],
  ["refresh", "Atualizar"],
] as const;

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  if (!isAdminCookieAuthorized(cookieStore)) {
    redirect("/login?next=/admin");
  }

  const ranked = rankIdeas(editorialIdeas);
  const [allArticles, automationLog, automationState, opportunities, metrics, systemStatus] =
    await Promise.all([
      getAllArticles(),
      getAutomationLog(),
      getAutomationState(),
      collectSourceSignals().catch(() => []),
      getMetrics(),
      getSystemStatus(),
    ]);
  const articleCountByBlog = new Map(
    blogs.map((blog) => [
      blog.slug,
      allArticles.filter((article: any) => article.blog === blog.slug).length,
    ]),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Cockpit editorial
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
            Fila, score e operacao diaria
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Este painel organiza o trabalho, mostra prioridade e salva artigos
            no banco local JSON antes da publicacao.
          </p>
        </div>
        <Link
          href="/api/trends"
          className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Ver API de tendencias
        </Link>
        <form action="/api/auth/logout" method="post">
          <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-900">
            Sair
          </button>
        </form>
      </div>

      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        {blogs.map((blog) => {
          return (
            <div key={blog.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div
                className="mb-4 h-2 w-16 rounded-full"
                style={{ backgroundColor: blog.accent }}
              />
              <h2 className="text-xl font-semibold">{blog.name}</h2>
              <p className="mt-2 text-sm text-slate-600">{blog.cadence}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-600">Artigos</p>
                  <p className="font-mono text-2xl font-semibold">
                    {articleCountByBlog.get(blog.slug) ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-600">Prioridade</p>
                  <p className="text-2xl font-semibold">{blog.priority}</p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <SystemStatusPanel status={systemStatus} />

      <AutomationPanel
        initialLog={automationLog}
        initialState={automationState}
        opportunities={opportunities}
      />

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold">Pipeline de artigos</h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-5">
          {statuses.map(([status, label]) => (
            <div key={status} className="rounded-xl bg-slate-50 p-4">
              <h3 className="font-semibold">{label}</h3>
              <div className="mt-3 space-y-2 text-sm">
                {blogs.flatMap((blog) =>
                  allArticles
                    .filter((article: any) => article.blog === blog.slug)
                    .filter((article: any) => article.status === status)
                    .map((article: any) => (
                      <div key={article.slug} className="rounded-lg bg-white p-3 shadow-sm">
                        <p className="font-semibold text-slate-900">{article.seoTitle}</p>
                        <p className="mt-1 text-xs text-slate-600">{blog.name}</p>
                      </div>
                    )),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold">Ideias priorizadas</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 py-3">Titulo</th>
                  <th className="border-b border-slate-200 py-3">Blog</th>
                  <th className="border-b border-slate-200 py-3">Categoria</th>
                  <th className="border-b border-slate-200 py-3">Score</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((idea) => (
                  <tr key={idea.title}>
                    <td className="border-b border-slate-100 py-4 pr-4">
                      <p className="font-semibold text-slate-950">{idea.title}</p>
                      <p className="mt-1 text-slate-600">{idea.angle}</p>
                    </td>
                    <td className="border-b border-slate-100 py-4">{idea.blog}</td>
                    <td className="border-b border-slate-100 py-4">{idea.category}</td>
                    <td className="border-b border-slate-100 py-4 font-mono text-lg font-semibold">
                      {getIdeaScore(idea)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form
          action="/api/draft"
          method="post"
          className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white"
        >
          <h2 className="text-2xl font-semibold">Gerador de rascunho</h2>
          <p className="mt-2 text-sm text-slate-300">
            Envia para a API. Se `OPENAI_API_KEY` nao existir, retorna um
            rascunho estruturado de fallback.
          </p>
          <label className="mt-5 grid gap-2 text-sm">
            Ideia
            <textarea
              name="idea"
              required
              className="min-h-32 rounded-xl border border-white/10 bg-white/10 p-3 text-white outline-none"
              defaultValue="Mejores moviles Xiaomi por menos de 300 euros esta semana"
            />
          </label>
          <label className="mt-4 grid gap-2 text-sm">
            Blog
            <select
              name="blog"
              className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none"
              defaultValue="chollostech"
            >
              {blogs.map((blog) => (
                <option key={blog.slug} value={blog.slug}>
                  {blog.name}
                </option>
              ))}
            </select>
          </label>
          <button className="mt-5 w-full rounded-xl bg-white px-4 py-3 font-semibold text-slate-950">
            Gerar JSON de rascunho
          </button>
        </form>
      </section>

      <ArticleManager blogs={blogs} initialArticles={allArticles} />
      <MetricsPanel blogs={blogs} initialMetrics={metrics} />
    </div>
  );
}
