"use client";

import { useMemo, useState, useTransition } from "react";
import type { Article, Blog, EditorialStatus } from "@/lib/types";

const statuses: { value: EditorialStatus; label: string }[] = [
  { value: "idea", label: "Ideia" },
  { value: "draft", label: "Rascunho" },
  { value: "ai_review", label: "Revisao IA" },
  { value: "approved", label: "Aprovado" },
  { value: "published", label: "Publicado" },
  { value: "quarantine", label: "Quarentena" },
  { value: "refresh", label: "Atualizar" },
];

type FormState = {
  blog: string;
  status: EditorialStatus;
  seoTitle: string;
  discoverTitle: string;
  slug: string;
  metaDescription: string;
  category: string;
  tags: string;
  heroImage: string;
  summary: string;
  content: string;
  faqs: string;
  sources: string;
  affiliateStore: string;
  affiliateLabel: string;
  affiliateUrl: string;
};

function emptyForm(defaultBlog: string, defaultCategory: string): FormState {
  return {
    blog: defaultBlog,
    status: "ai_review",
    seoTitle: "",
    discoverTitle: "",
    slug: "",
    metaDescription: "",
    category: defaultCategory,
    tags: "",
    heroImage: "",
    summary: "",
    content: "",
    faqs: "",
    sources: "",
    affiliateStore: "",
    affiliateLabel: "",
    affiliateUrl: "",
  };
}

export function ArticleManager({
  blogs,
  initialArticles,
}: {
  blogs: Blog[];
  initialArticles: Article[];
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [form, setForm] = useState(() =>
    emptyForm(blogs[0]?.slug ?? "chollostech", blogs[0]?.categories[0] ?? "General"),
  );
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const selectedBlog = useMemo(
    () => blogs.find((blog) => blog.slug === form.blog) ?? blogs[0],
    [blogs, form.blog],
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage((data.errors ?? [data.error]).join(" "));
        return;
      }
      setArticles((current) => [data.article, ...current]);
      setForm(emptyForm(form.blog, selectedBlog?.categories[0] ?? "General"));
      setMessage("Artigo salvo no banco local data/articles.json.");
    });
  }

  async function changeStatus(article: Article, status: EditorialStatus) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blog: article.blog, slug: article.slug, status }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage((data.errors ?? [data.error]).join(" "));
        return;
      }
      setArticles((current) =>
        current.map((item) =>
          item.blog === article.blog && item.slug === article.slug
            ? data.article
            : item,
        ),
      );
      setMessage(`Status atualizado para ${status}.`);
    });
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold">Editor operacional</h2>
        <p className="mt-2 text-sm text-slate-600">
          Crie artigos manualmente quando quiser. A operacao principal agora e
          automatica: writer IA, revisor IA e publicacao quando aprovado.
        </p>
        {message ? (
          <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm font-medium text-slate-800">
            {message}
          </p>
        ) : null}

        <form onSubmit={submitArticle} className="mt-5 grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm font-medium">
              Blog
              <select
                className="rounded-xl border border-slate-300 p-3"
                value={form.blog}
                onChange={(event) => {
                  const nextBlog = blogs.find((blog) => blog.slug === event.target.value);
                  setForm((current) => ({
                    ...current,
                    blog: event.target.value,
                    category: nextBlog?.categories[0] ?? current.category,
                  }));
                }}
              >
                {blogs.map((blog) => (
                  <option key={blog.slug} value={blog.slug}>
                    {blog.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Status
              <select
                className="rounded-xl border border-slate-300 p-3"
                value={form.status}
                onChange={(event) => update("status", event.target.value as EditorialStatus)}
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Categoria
              <select
                className="rounded-xl border border-slate-300 p-3"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
              >
                {selectedBlog?.categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium">
            Titulo SEO
            <input
              className="rounded-xl border border-slate-300 p-3"
              value={form.seoTitle}
              onChange={(event) => update("seoTitle", event.target.value)}
              required
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Titulo Discover
              <input
                className="rounded-xl border border-slate-300 p-3"
                value={form.discoverTitle}
                onChange={(event) => update("discoverTitle", event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Slug opcional
              <input
                className="rounded-xl border border-slate-300 p-3"
                value={form.slug}
                onChange={(event) => update("slug", event.target.value)}
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium">
            Meta description
            <textarea
              className="min-h-20 rounded-xl border border-slate-300 p-3"
              value={form.metaDescription}
              onChange={(event) => update("metaDescription", event.target.value)}
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Resumo
            <textarea
              className="min-h-20 rounded-xl border border-slate-300 p-3"
              value={form.summary}
              onChange={(event) => update("summary", event.target.value)}
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Conteudo, separando paragrafos por linha em branco
            <textarea
              className="min-h-56 rounded-xl border border-slate-300 p-3"
              value={form.content}
              onChange={(event) => update("content", event.target.value)}
              required
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Tags separadas por virgula
              <input
                className="rounded-xl border border-slate-300 p-3"
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Imagem destacada URL
              <input
                className="rounded-xl border border-slate-300 p-3"
                value={form.heroImage}
                onChange={(event) => update("heroImage", event.target.value)}
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium">
            Fontes, uma por linha: titulo | publisher | url
            <textarea
              className="min-h-24 rounded-xl border border-slate-300 p-3"
              value={form.sources}
              onChange={(event) => update("sources", event.target.value)}
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            FAQ opcional, uma por linha: pergunta | resposta
            <textarea
              className="min-h-20 rounded-xl border border-slate-300 p-3"
              value={form.faqs}
              onChange={(event) => update("faqs", event.target.value)}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <input
              className="rounded-xl border border-slate-300 p-3"
              placeholder="Loja afiliada"
              value={form.affiliateStore}
              onChange={(event) => update("affiliateStore", event.target.value)}
            />
            <input
              className="rounded-xl border border-slate-300 p-3"
              placeholder="Texto do botao"
              value={form.affiliateLabel}
              onChange={(event) => update("affiliateLabel", event.target.value)}
            />
            <input
              className="rounded-xl border border-slate-300 p-3"
              placeholder="URL afiliada"
              value={form.affiliateUrl}
              onChange={(event) => update("affiliateUrl", event.target.value)}
            />
          </div>
          <button
            disabled={isPending}
            className="rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {isPending ? "Salvando..." : "Salvar artigo"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold">Artigos no banco</h2>
        <div className="mt-5 max-h-[860px] space-y-3 overflow-auto pr-1">
          {articles.map((article) => (
            <div key={`${article.blog}-${article.slug}`} className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                {article.blog} · {article.status}
              </p>
              <h3 className="mt-2 font-semibold text-slate-950">{article.seoTitle}</h3>
              {typeof article.reviewScore === "number" ? (
                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Score IA: {article.reviewScore}/100 · {article.reviewStatus}
                </p>
              ) : null}
              {article.reviewNotes?.length ? (
                <p className="mt-2 text-xs text-slate-600">
                  {article.reviewNotes.slice(0, 2).join(" ")}
                </p>
              ) : null}
              <p className="mt-2 text-xs text-slate-600">/{article.blog}/{article.slug}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <button
                    key={status.value}
                    disabled={isPending || article.status === status.value}
                    onClick={() => changeStatus(article, status.value)}
                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold disabled:opacity-40"
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
