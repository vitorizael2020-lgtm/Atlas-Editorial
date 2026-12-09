import Link from "next/link";
import Image from "next/image";
import { articleCoverMeta, displayCoverPath } from "@/lib/covers";
import { listingTitle } from "@/lib/headlines";
import type { Article, Blog } from "@/lib/types";

export function ArticleCard({ article, blog }: { article: Article; blog: Blog }) {
  const title = listingTitle(article);

  return (
    <Link
      href={`/${blog.slug}/${article.slug}`}
      className="group grid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
      style={{ borderTop: `3px solid ${blog.accent}` }}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
        <Image
          src={displayCoverPath(article.heroImage, articleCoverMeta(article))}
          alt={article.seoTitle}
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
        />
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: blog.accent }}
          />
          {article.category}
        </div>
        <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-950 group-hover:text-slate-600">
          {title}
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
          {article.summary}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {article.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-slate-700"
              style={{ backgroundColor: `${blog.accent}12` }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
