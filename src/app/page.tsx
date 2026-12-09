import Link from "next/link";
import Image from "next/image";
import { ArticleCard } from "@/components/ArticleCard";
import { AdSlot } from "@/components/AdSlot";
import { getAllArticles } from "@/lib/article-store";
import { blogs, getBlog } from "@/lib/content";
import { articleCoverMeta, displayCoverPath } from "@/lib/covers";
import { formatArticleDate } from "@/lib/dates";
import { isPublicListingArticle, sortForPublicDisplay } from "@/lib/display-ranking";
import { listingTitle } from "@/lib/headlines";
import type { Article } from "@/lib/types";

export const revalidate = 1800;

function articleHref(article: Article) {
  return `/${article.blog}/${article.slug}`;
}

function StoryLink({ article, size = "normal" }: { article: Article; size?: "normal" | "compact" }) {
  const blog = getBlog(article.blog);
  const title = listingTitle(article);

  return (
    <Link
      href={articleHref(article)}
      className="group grid gap-3 border-t border-slate-200 pt-4 first:border-t-0 first:pt-0"
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: blog?.accent ?? "#2563eb" }}
        />
        {blog?.name ?? article.blog}
      </div>
      <h3
        className={
          size === "compact"
            ? "text-base font-semibold leading-snug text-slate-950 group-hover:text-slate-600"
            : "text-xl font-semibold leading-tight text-slate-950 group-hover:text-slate-600"
        }
      >
        {title}
      </h3>
      {size === "normal" ? (
        <p className="line-clamp-2 text-sm leading-6 text-slate-600">{article.summary}</p>
      ) : null}
    </Link>
  );
}

export default async function Home() {
  const articles = await getAllArticles();
  const published = articles
    .filter((article) => article.status === "published")
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

  const displayArticles = sortForPublicDisplay(published).filter(isPublicListingArticle);
  const lead = displayArticles[0];
  const secondary = displayArticles.slice(1, 4);
  const feed = displayArticles.slice(4, 16);
  const editorial = displayArticles.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      <section className="border-b border-slate-200 bg-[linear-gradient(135deg,#eef2ff_0%,#ffffff_48%,#ecfeff_100%)]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <div className="mb-5 h-1.5 w-24 rounded-full bg-slate-950" />
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
              Portada
            </p>
            <h1 className="mt-3 max-w-[22rem] break-words text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:max-w-4xl sm:text-4xl md:text-5xl">
              Guías claras para comprar mejor y entender la tecnología.
            </h1>
          </div>
          <p className="max-w-[22rem] text-base leading-7 text-slate-600 sm:max-w-xl lg:justify-self-end">
            Comparativas, ofertas revisadas y explicaciones prácticas para lectores
            en España. Sin titulares vacíos ni recomendaciones sin contexto.
          </p>
        </div>
      </section>

      {lead ? (
        <section className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.9fr)]">
            <Link
              href={articleHref(lead)}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                <Image
                  src={displayCoverPath(lead.heroImage, articleCoverMeta(lead))}
                  alt={lead.seoTitle}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 62vw, 100vw"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 md:p-7">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
                  <span>{getBlog(lead.blog)?.name}</span>
                  <span>{formatArticleDate(lead.publishedAt)}</span>
                </div>
                <h2 className="mt-4 max-w-4xl text-2xl font-semibold leading-tight tracking-tight text-slate-950 md:text-4xl">
                  {listingTitle(lead)}
                </h2>
                <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
                  {lead.summary}
                </p>
              </div>
            </Link>

            <aside className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                  Ahora en portada
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Selección rápida
                </h2>
              </div>
              {secondary.map((article) => (
                <StoryLink key={`${article.blog}-${article.slug}`} article={article} />
              ))}
            </aside>
          </div>
        </section>
      ) : null}

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-5 flex items-end justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                Últimas publicaciones
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-slate-950">
                Nuevas guías y comparativas
              </h2>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {feed.map((article) => {
              const blog = getBlog(article.blog);
              if (!blog) return null;
              return <ArticleCard key={`${article.blog}-${article.slug}`} article={article} blog={blog} />;
            })}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {blogs.map((blog) => (
              <Link
                key={blog.slug}
                href={`/${blog.slug}`}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-500"
              >
                Ver {blog.name}
              </Link>
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <AdSlot label="Publicidad lateral" placement="sidebar" />
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
              Curado por tema
            </p>
            <div className="mt-4 grid gap-4">
              {editorial.map((article) => (
                <StoryLink
                  key={`${article.blog}-${article.slug}`}
                  article={article}
                  size="compact"
                />
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">Herramientas útiles</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Calculadoras y guías prácticas para comparar antes de comprar.
            </p>
            <Link
              href="/herramientas"
              className="mt-4 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Abrir herramientas
            </Link>
          </section>
        </aside>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
              Secciones
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              Explora por categoría
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {blogs.map((blog) => (
              <Link
                key={blog.slug}
                href={`/${blog.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                style={{ borderTop: `4px solid ${blog.accent}` }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                  {blog.niche}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-slate-950 group-hover:text-slate-600">
                  {blog.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                  {blog.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
