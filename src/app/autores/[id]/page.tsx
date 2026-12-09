import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { articles, blogs, editors, getEditor } from "@/lib/content";

export function generateStaticParams() {
  return editors.map((editor) => ({ id: editor.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const editor = getEditor(id);
  if (!editor) return {};
  return {
    title: editor.name,
    description: editor.bio,
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const editor = editors.find((item) => item.id === id);
  if (!editor) notFound();

  const authored = articles
    .filter((article) => article.status === "published")
    .filter((article) => {
      const blog = blogs.find((item) => item.slug === article.blog);
      return (article.editorId ?? blog?.editorId) === editor.id;
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <section className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-[180px_1fr] md:p-8">
        <div
          className="aspect-square rounded-2xl bg-cover bg-center"
          style={{ backgroundImage: `url(${editor.avatar})` }}
        />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">
            Equipo editorial
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-slate-950">
            {editor.name}
          </h1>
          <p className="mt-2 text-lg text-slate-600">{editor.role}</p>
          <p className="mt-5 max-w-3xl leading-7 text-slate-700">{editor.bio}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {editor.expertise.map((item) => (
              <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-sm">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Articulos publicados</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {authored.map((article) => {
            const blog = blogs.find((item) => item.slug === article.blog)!;
            return <ArticleCard key={article.slug} article={article} blog={blog} />;
          })}
        </div>
      </section>
    </div>
  );
}
