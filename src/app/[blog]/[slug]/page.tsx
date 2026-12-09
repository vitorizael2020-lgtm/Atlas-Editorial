import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { AffiliateBox } from "@/components/AffiliateBox";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleReadTracker } from "@/components/ArticleReadTracker";
import { AdSlot } from "@/components/AdSlot";
import { EditorByline } from "@/components/EditorByline";
import { SummaryBox } from "@/components/SummaryBox";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ReaderFeedback } from "@/components/ReaderFeedback";
import { PurchaseOptionsBlock } from "@/components/PurchaseOptionsBlock";
import { getAllArticles, getArticleStore, getArticlesByBlogStore } from "@/lib/article-store";
import { buildBuyingOptions } from "@/lib/buying-options";
import { getBlog, getEditor } from "@/lib/content";
import { articleCoverMeta, displayCoverPath } from "@/lib/covers";
import { formatArticleDate, structuredArticleDate } from "@/lib/dates";
import { isPublicListingArticle } from "@/lib/display-ranking";
import { listingTitle } from "@/lib/headlines";
import { absoluteUrl, articleImageUrl, articleJsonLd } from "@/lib/seo";
import type { Article } from "@/lib/types";

export const revalidate = 1800;

export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles
    .filter((article) => article.status === "published" && isPublicListingArticle(article))
    .map((article) => ({ blog: article.blog, slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ blog: string; slug: string }>;
}): Promise<Metadata> {
  const { blog: blogSlug, slug } = await params;
  const blog = getBlog(blogSlug);
  const article = await getArticleStore(blogSlug, slug);
  if (!blog || !article || !isPublicListingArticle(article)) return {};

  return {
    title: article.seoTitle,
    description: article.metaDescription,
    keywords: article.tags,
    alternates: {
      canonical: absoluteUrl(`/${blog.slug}/${article.slug}`),
    },
    openGraph: {
      title: article.discoverTitle,
      description: article.metaDescription,
      url: absoluteUrl(`/${blog.slug}/${article.slug}`),
      images: [{ url: articleImageUrl(article) }],
      type: "article",
      publishedTime: structuredArticleDate(article.publishedAt),
      modifiedTime: structuredArticleDate(article.updatedAt),
    },
  };
}

function topicHref(blogSlug: string, topic: string) {
  return `/${blogSlug}?tema=${encodeURIComponent(topic)}`;
}

function buildTopicRail(article: Article, topics: string[]) {
  return Array.from(new Set([...topics, ...article.tags])).slice(0, 10);
}

function RecentLink({ article, blogSlug }: { article: Article; blogSlug: string }) {
  const title = listingTitle(article);

  return (
    <Link
      href={`/${blogSlug}/${article.slug}`}
      className="group block border-t border-slate-200 py-3 first:border-t-0 first:pt-0"
    >
      <p className="text-sm font-semibold leading-5 text-slate-950 group-hover:text-slate-600">
        {title}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        hace {Math.max(1, article.readMinutes)} min de lectura
      </p>
    </Link>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ blog: string; slug: string }>;
}) {
  const { blog: blogSlug, slug } = await params;
  const blog = getBlog(blogSlug);
  const article = await getArticleStore(blogSlug, slug);
  if (!blog || !article || !isPublicListingArticle(article)) notFound();

  const blogArticles = (await getArticlesByBlogStore(blog.slug)).filter(
    (item) => item.slug !== article.slug && isPublicListingArticle(item),
  );
  const related = blogArticles.slice(0, 5);
  const topicRail = buildTopicRail(article, blog.recurringTopics);
  const editor = getEditor(article.editorId ?? blog.editorId);
  const buyingOptions = buildBuyingOptions(article);
  const hasAmazonLink = article.affiliates?.some((item) =>
    `${item.store} ${item.url}`.toLowerCase().includes("amazon"),
  );
  const pageStyle = {
    "--blog-accent": blog.accent,
    "--blog-soft": `${blog.accent}18`,
  } as CSSProperties;

  return (
    <article className="min-h-screen bg-[#f3f6fb]" style={pageStyle}>
      <ArticleReadTracker blog={blog.slug} articleSlug={article.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd(article, blog)),
        }}
      />

      <header className="bg-slate-950 text-white">
        <div className="border-b border-white/10 bg-slate-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
            <Link href={`/${blog.slug}`} className="flex items-center gap-3 font-semibold">
              <span
                className="h-8 w-8 rounded-full border border-white/20"
                style={{ backgroundColor: blog.accent }}
              />
              <span>{blog.name}</span>
            </Link>
            <Link
              href="/"
              className="hidden rounded-md border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/80 transition hover:bg-white/10 sm:inline-flex"
            >
              Nuevo
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="scrollbar-hide flex gap-6 overflow-x-auto border-b border-white/10 pb-4 text-xs font-semibold uppercase tracking-[0.12em] text-white/75">
            {topicRail.map((topic) => (
              <Link
                key={topic}
                href={topicHref(blog.slug, topic)}
                className="shrink-0 transition hover:text-white"
              >
                {topic}
              </Link>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-10">
          <div className="rounded-xl border border-white/10 bg-[linear-gradient(135deg,rgba(15,23,42,0.92)_0%,rgba(15,23,42,0.76)_58%,rgba(15,23,42,0.92)_100%)] p-5 shadow-2xl md:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/65">
              <span>{blog.name}</span>
              <span>-</span>
              <span>{article.category}</span>
              <span>-</span>
              <time dateTime={structuredArticleDate(article.publishedAt)}>
                {formatArticleDate(article.publishedAt)}
              </time>
            </div>
            <h1 className="mt-5 max-w-5xl break-words text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-6xl md:leading-[1.03]">
              {article.seoTitle}
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/72">
              {article.summary}
            </p>
            <div className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <span className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-slate-950">
                {article.readMinutes} min de lectura
              </span>
              <span className="rounded-md border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/80">
                {article.sources.length} fuentes
              </span>
              <span className="rounded-md border border-white/15 px-3 py-1.5 text-sm font-semibold text-white/80">
                Actualizado {formatArticleDate(article.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="relative aspect-[16/8] overflow-hidden rounded-xl bg-slate-100 shadow-sm md:aspect-[16/7]">
            <Image
              src={displayCoverPath(article.heroImage, articleCoverMeta(article))}
              alt={article.seoTitle}
              fill
              priority
              sizes="(min-width: 1024px) 960px, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,760px)_320px] lg:justify-center">
        <div className="min-w-0">
          <EditorByline editor={editor} />
          <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-600">
            <time dateTime={structuredArticleDate(article.publishedAt)}>
              Publicado {formatArticleDate(article.publishedAt)}
            </time>
            <time dateTime={structuredArticleDate(article.updatedAt)}>
              Actualizado {formatArticleDate(article.updatedAt)}
            </time>
          </div>

          {article.affiliates?.length ? (
            <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
              Aviso: este articulo puede incluir enlaces de afiliado. Si compras desde
              ellos, podemos recibir una comision sin coste adicional para ti. La
              seleccion editorial no depende de esa comision.
              {hasAmazonLink
                ? " En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables."
                : ""}
            </p>
          ) : null}

          <div className="mt-8">
            <SummaryBox summary={article.summary} />
          </div>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white px-5 py-7 shadow-sm md:px-8">
            <div className="space-y-7 text-slate-800">
              {article.content.map((paragraph, i) => (
                <div key={i}>
                  <p className="text-lg leading-8 text-slate-800">{paragraph}</p>
                  {i === Math.min(2, article.content.length - 1) && buyingOptions.length ? (
                    <PurchaseOptionsBlock
                      items={buyingOptions}
                      accent={blog.accent}
                      blog={blog.slug}
                      articleSlug={article.slug}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <AdSlot label="Publicidad entre contenido" placement="inArticle" />

          {buyingOptions.length ? (
            <section
              className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              style={{ borderTop: `4px solid ${blog.accent}` }}
            >
              <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-600">
                    Comparativa rapida
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                    Modelos que merece la pena vigilar
                  </h2>
                </div>
                <p className="text-sm text-slate-600">
                  Precios orientativos: revisar antes de comprar.
                </p>
              </div>
              <ComparisonTable
                items={buyingOptions.map((pick) => ({
                  name: pick.name,
                  price: pick.price,
                  pros: pick.pros,
                  cons: pick.cons,
                  features: [`Ideal para: ${pick.bestFor}`, `Tienda: ${pick.store}`],
                  link: pick.url,
                  image: pick.image,
                  store: pick.store,
                }))}
                blog={blog.slug}
                articleSlug={article.slug}
              />
            </section>
          ) : null}

          {article.faqs.length ? (
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-semibold text-slate-950">Preguntas frecuentes</h2>
              <div className="mt-5 grid gap-4">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="rounded-lg bg-slate-50 p-4">
                    <h3 className="font-semibold text-slate-950">{faq.question}</h3>
                    <p className="mt-2 text-slate-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-950">Fuentes</h2>
            <ul className="mt-4 grid gap-3 text-sm text-slate-600">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a
                    className="font-semibold text-slate-950 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-600"
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.title}
                  </a>{" "}
                  - {source.publisher}
                </li>
              ))}
            </ul>
          </section>

          <ReaderFeedback />

          {related.length > 0 && (
            <section className="mt-12 border-t border-slate-200 pt-10">
              <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-950">
                Sigue leyendo en {blog.name}
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {related.slice(0, 4).map((item) => (
                  <ArticleCard key={item.slug} article={item} blog={blog} />
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <AdSlot label="Publicidad lateral" placement="sidebar" />
          <AffiliateBox
            items={article.affiliates ?? []}
            blog={blog.slug}
            articleSlug={article.slug}
          />
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Reciente en {blog.name}</h2>
            <div className="mt-4">
              {related.map((item) => (
                <RecentLink key={item.slug} article={item} blogSlug={blog.slug} />
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-950">Temas del articulo</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.slice(0, 8).map((tag) => (
                <Link
                  key={tag}
                  href={topicHref(blog.slug, tag)}
                  className="rounded-md px-3 py-1 text-sm font-semibold text-slate-700"
                  style={{ backgroundColor: `${blog.accent}14` }}
                >
                  {tag}
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </article>
  );
}
