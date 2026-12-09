import { revalidatePath } from "next/cache";
import {
  buildArticleFromInput,
  getAllArticles,
  saveAllArticles,
  validateArticle,
} from "@/lib/article-store";
import { getBlog } from "@/lib/content";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";
import type { Article, EditorialStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const articles = await getAllArticles();
  return Response.json({ ok: true, articles });
}

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const body = await request.json();
  const article = buildArticleFromInput(body);
  const errors = validateArticle(article);

  if (!getBlog(article.blog)) {
    errors.push("Blog desconhecido.");
  }

  if (errors.length) {
    return Response.json({ ok: false, errors }, { status: 400 });
  }

  const articles = await getAllArticles();
  if (
    articles.some(
      (item) => item.blog === article.blog && item.slug === article.slug,
    )
  ) {
    return Response.json(
      { ok: false, errors: ["Ja existe artigo com este slug neste blog."] },
      { status: 409 },
    );
  }

  await saveAllArticles([article, ...articles]);
  revalidatePath("/");
  revalidatePath(`/${article.blog}`);
  revalidatePath(`/${article.blog}/${article.slug}`);

  return Response.json({ ok: true, article }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const body = (await request.json()) as {
    blog: string;
    slug: string;
    status: EditorialStatus;
  };
  const articles = await getAllArticles();
  const index = articles.findIndex(
    (article) => article.blog === body.blog && article.slug === body.slug,
  );

  if (index === -1) {
    return Response.json({ ok: false, error: "Artigo nao encontrado." }, { status: 404 });
  }

  articles[index] = {
    ...articles[index],
    status: body.status,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  const errors = validateArticle(articles[index]);
  if (body.status === "published" && errors.length) {
    return Response.json({ ok: false, errors }, { status: 400 });
  }

  await saveAllArticles(articles);
  revalidatePath("/");
  revalidatePath(`/${body.blog}`);
  revalidatePath(`/${body.blog}/${body.slug}`);

  return Response.json({ ok: true, article: articles[index] });
}

export async function PUT(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const body = (await request.json()) as {
    blog: string;
    slug: string;
    updates: Partial<Article>;
  };
  const articles = await getAllArticles();
  const index = articles.findIndex(
    (article) => article.blog === body.blog && article.slug === body.slug,
  );

  if (index === -1) {
    return Response.json({ ok: false, error: "Artigo nao encontrado." }, { status: 404 });
  }

  const previous = articles[index];
  const nextArticle = {
    ...previous,
    ...body.updates,
    blog: body.updates.blog ?? previous.blog,
    slug: body.updates.slug ?? previous.slug,
    updatedAt: new Date().toISOString().slice(0, 10),
  } satisfies Article;

  if (!getBlog(nextArticle.blog)) {
    return Response.json({ ok: false, errors: ["Blog desconhecido."] }, { status: 400 });
  }

  const duplicated = articles.some(
    (article, itemIndex) =>
      itemIndex !== index &&
      article.blog === nextArticle.blog &&
      article.slug === nextArticle.slug,
  );
  if (duplicated) {
    return Response.json(
      { ok: false, errors: ["Ja existe artigo com este slug neste blog."] },
      { status: 409 },
    );
  }

  const errors = validateArticle(nextArticle);
  if (nextArticle.status === "published" && errors.length) {
    return Response.json({ ok: false, errors }, { status: 400 });
  }

  articles[index] = nextArticle;
  await saveAllArticles(articles);
  revalidatePath("/");
  revalidatePath(`/${previous.blog}`);
  revalidatePath(`/${previous.blog}/${previous.slug}`);
  revalidatePath(`/${nextArticle.blog}`);
  revalidatePath(`/${nextArticle.blog}/${nextArticle.slug}`);

  return Response.json({ ok: true, article: nextArticle });
}
