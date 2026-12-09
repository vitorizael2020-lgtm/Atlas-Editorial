import { getBlog } from "@/lib/content";
import { isAdminRequestAuthorized, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

function fallbackDraft(idea: string, blogSlug: string) {
  const blog = getBlog(blogSlug);
  const title = idea.trim();
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

  return {
    status: "ai_review",
    blog: blogSlug,
    seoTitle: title,
    discoverTitle: title.length > 58 ? title.slice(0, 55) + "..." : title,
    slug,
    metaDescription:
      "Borrador inicial pendiente de revision humana, fuentes, precios locales y enlaces de afiliado.",
    category: blog?.categories[0] ?? "General",
    tags: blog?.recurringTopics.slice(0, 5) ?? [],
    summary:
      "Resumen pendiente: explicar el valor para un usuario en Espana y evitar copiar o traducir literalmente fuentes externas.",
    outline: [
      "Contexto para Espana",
      "Que cambia o por que importa",
      "Datos, precios o ejemplos locales",
      "Recomendacion practica",
      "FAQ breve",
    ],
    editorialChecks: [
      "Anadir al menos 2 fuentes",
      "Verificar precios o disponibilidad",
      "Anadir contexto propio",
      "Evitar promesas exageradas en Discover",
      "Marcar enlaces afiliados como sponsored/nofollow",
    ],
  };
}

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) return unauthorized();
  const contentType = request.headers.get("content-type") ?? "";
  let idea = "";
  let blog = "chollostech";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    idea = String(body.idea ?? "");
    blog = String(body.blog ?? blog);
  } else {
    const formData = await request.formData();
    idea = String(formData.get("idea") ?? "");
    blog = String(formData.get("blog") ?? blog);
  }

  if (!idea.trim()) {
    return Response.json({ ok: false, error: "Idea obrigatoria." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({
      ok: true,
      mode: "fallback",
      draft: fallbackDraft(idea, blog),
    });
  }

  const selectedBlog = getBlog(blog);
  const prompt = `Crea un borrador editorial original para un blog en Espana.
Blog: ${selectedBlog?.name ?? blog}
Nicho: ${selectedBlog?.niche ?? "general"}
Idea: ${idea}
Devuelve JSON con seoTitle, discoverTitle, slug, metaDescription, category, tags, summary, content paragraphs, faqs, sourceQueries y editorialChecks.
Titulares: seoTitle debe incluir palabra clave + tension honesta; discoverTitle debe ser mas curioso y corto para portada. Usa patrones como "cuando compensa y cuando no", "parece X, pero Y", "lo que cambia desde hoy", "antes de comprar X". No uses clickbait vacio.
No copies ni traduzcas fuentes. Incluye instrucciones para verificar precios, fuentes y enlaces afiliados.`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-5.4",
      input: prompt,
    }),
  });

  if (!response.ok) {
    return Response.json({
      ok: true,
      mode: "fallback-after-ai-error",
      draft: fallbackDraft(idea, blog),
      aiStatus: response.status,
    });
  }

  const data = await response.json();
  return Response.json({
    ok: true,
    mode: "openai",
    raw: data,
  });
}
