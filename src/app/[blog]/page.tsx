import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticlesByBlogStore } from "@/lib/article-store";
import { blogs, getBlog } from "@/lib/content";
import { articleCoverMeta, displayCoverPath } from "@/lib/covers";
import { formatArticleDate } from "@/lib/dates";
import { isPublicListingArticle, sortForPublicDisplay } from "@/lib/display-ranking";
import { listingTitle } from "@/lib/headlines";
import { absoluteUrl } from "@/lib/seo";
import type { Article } from "@/lib/types";

export const revalidate = 1800;

export function generateStaticParams() {
  return blogs.map((blog) => ({ blog: blog.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ blog: string }>;
}): Promise<Metadata> {
  const { blog: blogSlug } = await params;
  const blog = getBlog(blogSlug);
  if (!blog) return {};

  return {
    title: blog.name,
    description: blog.description,
    alternates: {
      canonical: absoluteUrl(`/${blog.slug}`),
      types: {
        "application/rss+xml": absoluteUrl(`/${blog.slug}/rss.xml`),
      },
    },
    openGraph: {
      title: blog.name,
      description: blog.description,
      url: absoluteUrl(`/${blog.slug}`),
    },
  };
}

function normalizeTopic(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function topicHref(blogSlug: string, topic?: string) {
  if (!topic) return `/${blogSlug}`;
  return `/${blogSlug}?tema=${encodeURIComponent(topic)}`;
}

const topicAliases: Record<string, string[]> = {
  rtx: ["rtx", "gpu", "grafica", "gaming", "portatil gaming", "steam deck", "rog ally"],
  ssd: ["ssd", "disco", "almacenamiento", "nvme", "memoria"],
  xiaomi: ["xiaomi", "redmi", "poco", "movil", "moviles", "smartphone"],
  poco: ["poco", "xiaomi", "redmi", "movil", "moviles"],
  iphone: ["iphone", "apple", "ios", "reacondicionado"],
  pccomponentes: ["pccomponentes", "portatil", "gaming", "ssd", "monitor", "oferta"],
  mediamarkt: ["mediamarkt", "smart tv", "tv", "televisor", "monitor", "oferta"],
  "amazon espana": ["amazon", "prime", "oferta", "chollo", "xiaomi", "ssd"],
  chatgpt: ["chatgpt", "openai", "prompt", "prompts", "ia"],
  gemini: ["gemini", "google", "android", "ia"],
  android: ["android", "movil", "gemini", "google"],
  windows: ["windows", "chrome", "pc", "productividad"],
  prompts: ["prompt", "prompts", "chatgpt", "ia"],
  "apps gratis": ["app", "apps", "gratis", "herramientas"],
  "electricos baratos": ["electrico", "electricos", "coche", "coches", "barato", "modelos"],
  "autonomia real": ["autonomia", "bateria", "kilometros", "degradacion"],
  "coste por km": ["coste", "km", "precio", "cargar", "gasolina"],
  "ayudas moves": ["moves", "ayudas", "plan", "subvencion"],
  "carga domestica": ["carga", "cargar", "cargador", "garaje", "enchufe"],
};

function articleMatchesTopic(article: Article, topic: string) {
  const normalizedTopic = normalizeTopic(topic);
  const terms = topicAliases[normalizedTopic] ?? [normalizedTopic];
  const haystack = normalizeTopic(
    [
      article.seoTitle,
      article.discoverTitle,
      article.metaDescription,
      article.category,
      article.summary,
      ...article.tags,
    ].join(" "),
  );

  return terms.some((term) => haystack.includes(normalizeTopic(term)));
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ blog: string }>;
  searchParams?: Promise<{ tema?: string | string[] }>;
}) {
  const { blog: blogSlug } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const blog = getBlog(blogSlug);
  if (!blog) notFound();

  const selectedTopic =
    typeof resolvedSearchParams.tema === "string"
      ? resolvedSearchParams.tema.trim()
      : "";
  const activeTopic = blog.recurringTopics.find(
    (topic) => normalizeTopic(topic) === normalizeTopic(selectedTopic),
  );
  const pageStyle = {
    "--blog-accent": blog.accent,
    "--blog-soft": `${blog.accent}16`,
    "--blog-faint": `${blog.accent}0f`,
  } as CSSProperties;
  const allArticles = sortForPublicDisplay(
    await getArticlesByBlogStore(blog.slug),
  ).filter(isPublicListingArticle);
  const articles = activeTopic
    ? allArticles.filter((article) => articleMatchesTopic(article, activeTopic))
    : allArticles;
  const lead = articles[0];
  const rest = articles.slice(1);
  const leadTitle = lead ? listingTitle(lead) : "";

  return (
    <div className="min-h-screen bg-[#f3f6fb]" style={pageStyle}>
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,var(--blog-faint)_0%,#ffffff_52%,#f8fafc_100%)]">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div
            className="mb-5 h-1.5 w-24 rounded-full"
            style={{ backgroundColor: blog.accent }}
          />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
            {blog.niche}
          </p>
          <h1 className="mt-3 max-w-4xl break-words text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
            {blog.name}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            {blog.description}
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              href={topicHref(blog.slug)}
              className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition ${
                activeTopic
                  ? "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  : "border-slate-950 bg-slate-950 text-white"
              }`}
            >
              Todos
            </Link>
            {blog.recurringTopics.slice(0, 7).map((topic) => (
              <Link
                key={topic}
                href={topicHref(blog.slug, topic)}
                className="rounded-md border px-3 py-1.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-sm"
                style={
                  activeTopic === topic
                    ? {
                        borderColor: blog.accent,
                        backgroundColor: blog.accent,
                        color: "#ffffff",
                      }
                    : {
                        borderColor: `${blog.accent}33`,
                        backgroundColor: "#ffffff",
                        color: "#334155",
                      }
                }
              >
                {topic}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {activeTopic ? (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Resultados para <span className="text-slate-950">{activeTopic}</span>
              </p>
              <Link
                href={topicHref(blog.slug)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
              >
                Ver todos
              </Link>
            </div>
          ) : null}

          {lead ? (
            <Link
              href={`/${blog.slug}/${lead.slug}`}
              className="group mb-8 block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative aspect-[16/7] overflow-hidden bg-slate-100 max-md:aspect-[16/10]">
                <Image
                  src={displayCoverPath(lead.heroImage, articleCoverMeta(lead))}
                  alt={lead.seoTitle}
                  fill
                  priority
                  sizes="(min-width: 1024px) 72vw, 100vw"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.45fr)] md:p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                    Destacado{" - "}{formatArticleDate(lead.publishedAt)}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-slate-950 group-hover:text-slate-600 md:text-4xl">
                    {leadTitle}
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-600">
                    {lead.summary}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-[var(--blog-soft)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                    Guia rapida
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {lead.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    Lectura de {lead.readMinutes} min con fuentes y contexto para Espana.
                  </p>
                </div>
              </div>
            </Link>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-2xl font-semibold text-slate-950">
                No hay articulos para este tema todavia
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
                El filtro funciona, pero este tema necesita mas publicaciones. Vuelve a
                la vista completa para ver todo el contenido disponible.
              </p>
              <Link
                href={topicHref(blog.slug)}
                className="mt-5 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Ver todos
              </Link>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {rest.map((article) => (
              <ArticleCard key={article.slug} article={article} blog={blog} />
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Temas destacados</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {blog.recurringTopics.map((topic) => (
                <Link
                  key={topic}
                  href={topicHref(blog.slug, topic)}
                  className="rounded-md px-3 py-1 text-sm font-semibold transition hover:shadow-sm"
                  style={
                    activeTopic === topic
                      ? {
                          backgroundColor: blog.accent,
                          color: "#ffffff",
                        }
                      : {
                          backgroundColor: `${blog.accent}12`,
                          color: "#334155",
                        }
                  }
                >
                  {topic}
                </Link>
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Fuentes monitorizadas</h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-600">
              {blog.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </section>
        </aside>
      </section>
    </div>
  );
}
