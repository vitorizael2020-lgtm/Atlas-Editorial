import { slugify } from "./article-store";
import { amazonSearchUrl } from "./affiliate-links";
import { normalizeProductPicks } from "./buying-options";
import { getBlog } from "./content";
import { getPoolImage } from "./image-pool";
import type { Article, SourceSignal } from "./types";

type RecentEditorialBrief = {
  title: string;
  discoverTitle: string;
  summary: string;
  signature: string;
  tags: string[];
};

const OPENAI_TIMEOUT_MS = 75_000;
const MIN_WORD_TARGET = 720;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = OPENAI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function countWords(content: string[]) {
  return content.join(" ").split(/\s+/).filter(Boolean).length;
}

function uniqueModels(models: (string | undefined)[]) {
  return [...new Set(models.filter(Boolean).map((model) => model!.trim()).filter(Boolean))];
}

function writerModels() {
  return uniqueModels([
    process.env.OPENAI_WRITER_MODEL ?? "gpt-5.4",
    process.env.OPENAI_WRITER_FALLBACK_MODEL ?? "gpt-5.4-mini",
    process.env.OPENAI_FALLBACK_MODEL,
  ]);
}

async function requestWriterJson(prompt: string, maxCompletionTokens: number) {
  let lastError = "";

  for (const model of writerModels()) {
    try {
      const response = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_completion_tokens: maxCompletionTokens,
          response_format: { type: "json_object" },
        }),
      });

      const text = await response.text();
      if (!response.ok) {
        lastError = `${model} falhou (${response.status}): ${text.slice(0, 180)}`;
        continue;
      }

      const data = JSON.parse(text);
      return data.choices?.[0]?.message?.content ?? "";
    } catch (error) {
      lastError = `${model} falhou: ${error instanceof Error ? error.message : "erro desconhecido"}`;
    }
  }

  console.warn(lastError || "Todos os modelos de escrita falharam.");
  return "";
}

function affiliateFor(blogSlug: string, title: string) {
  if (blogSlug === "chollostech") {
    return [
      {
        store: "Amazon Espana",
        label: `Buscar ${title}`,
        url: amazonSearchUrl(title),
        note: "Enlace afiliado de Amazon marcado como sponsored/nofollow.",
      },
      {
        store: "PcComponentes",
        label: "Comparar en PcComponentes",
        url: "https://www.pccomponentes.com/",
        note: "Usar enlace afiliado cuando la cuenta este activa.",
      },
    ];
  }

  if (blogSlug === "ia-facil") {
    return [
      {
        store: "Producto propio",
        label: "Pack de prompts en preparacion",
        url: "/herramientas",
        note: "Enlace interno hasta publicar producto digital.",
      },
    ];
  }

  return undefined;
}

function sourcePlaybookFor(publisher: string) {
  const normalized = publisher.toLowerCase();
  if (/(compradiccion|chollometro|techradar|tom)/i.test(normalized)) {
    return [
      "Enfoque de compras: separar oferta real de descuento inflado.",
      "Explicar para quien merece la pena, precio psicologico en euros y alternativa cercana.",
      "No afirmar precio exacto salvo que venga en la senal; si falta, hablar de rango o criterio.",
    ].join(" ");
  }
  if (/(android authority|9to5google|the verge|ars technica|adslzone)/i.test(normalized)) {
    return [
      "Enfoque de uso practico: que cambia para Android, Windows, Google, IA o productividad.",
      "Convertir noticia en tutorial, checklist o explicacion para usuarios no tecnicos en Espana.",
      "Anadir limites, privacidad, coste y pasos de prueba antes de recomendar una app.",
    ].join(" ");
  }
  if (/(motorpasion|electrek|insideevs)/i.test(normalized)) {
    return [
      "Enfoque movilidad: traducir la noticia a coste real, autonomia, carga, garantia y ayudas en Espana.",
      "Diferenciar dato internacional de aplicacion local: si no esta disponible en Espana, decirlo.",
      "Priorizar calculos, contexto y dudas de compra antes que entusiasmo por un modelo.",
    ].join(" ");
  }
  return [
    "Enfoque general: usar la fuente como senal, no como texto base.",
    "Crear una pieza original con contexto local, criterios practicos y dudas que resolveria un lector en Espana.",
  ].join(" ");
}

function headlinePlaybookFor(blogSlug: string) {
  const shared = [
    "Usa una tension concreta: que cambia, que riesgo aparece, que truco hay, que conviene hacer antes de comprar o probar.",
    "Prefiere contraste editorial: 'cuándo compensa y cuándo no', 'no es X: es Y', 'parece barato, pero...', 'lo que debes revisar antes'.",
    "Ancla el titular en una situacion real del lector: 'si tienes un movil Xiaomi', 'antes de comprar una RTX', 'si cargas en garaje', 'si usas ChatGPT a diario'.",
    "Incluye un beneficio o consecuencia visible: ahorrar dinero, evitar una mala compra, entender un cambio, aprovechar una funcion gratis.",
    "Evita clickbait vacio: no uses 'increible', 'brutal', 'secreto', 'nadie te cuenta' ni promesas absolutas.",
  ];

  if (blogSlug === "chollostech") {
    return [
      ...shared,
      "Para ofertas, usa precio, tienda, limite o advertencia solo si la fuente lo permite: 'por menos de X', 'a mitad de precio', 'pero revisa esto antes'.",
      "El lector debe sentir que el articulo le ayuda a no perder dinero o no comprar mal.",
    ].join(" ");
  }

  if (blogSlug === "ia-facil") {
    return [
      ...shared,
      "Para IA, enfatiza utilidad practica y cambio de uso: 'ya puedes hacerlo gratis', 'el ajuste que conviene tocar', 'por que puede molestarte'.",
      "El lector debe sentir que hay una funcion, riesgo o limite que afecta a su uso diario.",
    ].join(" ");
  }

  return [
    ...shared,
    "Para coche electrico, usa coste real, autonomia, normativa, ayudas o uso cotidiano: 'los dias contados', 'cuanto compensa', 'lo que cambia en Espana'.",
    "El lector debe sentir que el articulo evita una decision cara o aclara una norma confusa.",
  ].join(" ");
}

function recentEditorialMemoryPrompt(recentArticles: RecentEditorialBrief[] = []) {
  if (!recentArticles.length) {
    return "No hay memoria editorial reciente disponible para este blog.";
  }

  const lines = recentArticles.map((article, index) => {
    const signature = article.signature ? ` | tema: ${article.signature}` : "";
    const tags = article.tags.length ? ` | tags: ${article.tags.join(", ")}` : "";
    return `${index + 1}. ${article.title}${signature}${tags}. Resumen: ${article.summary.slice(0, 180)}`;
  });

  return [
    "Memoria editorial de los ultimos 7 dias para este blog. NO repitas estas piezas, productos ni angulos salvo que la senal sea claramente una actualizacion nueva con dato diferente:",
    ...lines,
    "Si el tema nuevo se parece a uno de la lista, cambia a un angulo complementario muy distinto o devuelve una pieza que aporte una razon nueva verificable. No hagas otra version de la misma compra.",
  ].join("\n");
}

function fallbackArticle(signal: SourceSignal, runId: string, rewrite = false): Article {
  const blog = getBlog(signal.blog) ?? getBlog("chollostech")!;
  const today = new Date().toISOString().slice(0, 10);
  const baseTitle = signal.title.replace(/\s+/g, " ").trim();
  const seoTitle =
    signal.blog === "chollostech"
      ? `${baseTitle}: que mirar antes de comprar en Espana`
      : signal.blog === "coche-electrico"
        ? `${baseTitle}: impacto real para conductores en Espana`
        : `${baseTitle}: guia practica en espanol`;
  const slug = slugify(seoTitle);
  const blogContext =
    signal.blog === "chollostech"
      ? {
          lens:
            "Para una compra tecnologica en Espana, el precio no se puede mirar aislado. Conviene comparar tiendas como Amazon, PcComponentes, MediaMarkt o El Corte Ingles, revisar si la oferta incluye envio, garantia europea, devolucion sencilla y si el vendedor es fiable. Una rebaja que parece grande puede dejar de serlo si el producto viene de un marketplace sin soporte claro o si el modelo tiene una configuracion recortada.",
          checks:
            "El metodo practico es revisar tres cosas antes de decidir: precio historico, especificaciones que afectan al uso diario y alternativa cercana. En moviles, esto significa memoria, pantalla, bateria y anos de actualizaciones. En portatiles, procesador, RAM, SSD, grafica y refrigeracion. En televisores, brillo, panel, sistema operativo y puertos HDMI. El objetivo es separar chollo real de descuento inflado.",
          affiliate:
            "Si el articulo incluye enlaces de compra, deben usarse como ayuda para comparar, no como recomendacion ciega. La prioridad editorial sigue siendo explicar para quien tiene sentido la compra, que sacrificios hay y que precio aproximado haria que merezca la pena. Cuando no haya datos suficientes, es mejor guardar la oferta en seguimiento y actualizar despues.",
        }
      : signal.blog === "coche-electrico"
        ? {
            lens:
              "En coche electrico, el dato decisivo para Espana suele estar en el uso real: cuantos kilometros se hacen a diario, si hay garaje con enchufe, que potencia se puede contratar y si se depende de carga publica. Un modelo barato puede ser buena compra para ciudad y periferia, pero perder sentido para viajes frecuentes si carga lento o tiene autonomia ajustada.",
            checks:
              "La comparacion debe incluir coste por kilometro, degradacion esperada, garantia de bateria, disponibilidad de recambios, red de carga cercana y ayudas vigentes. Tambien importa el precio del seguro, los neumaticos y el valor de reventa. Sin esos datos, mirar solo el precio de compra deja fuera una parte importante del coste total.",
            affiliate:
              "Este tipo de contenido no debe empujar una compra rapida. Lo util es dar criterios, calculos y preguntas para que el lector pueda descartar opciones que no encajan. Si aparecen datos oficiales o pruebas independientes, el articulo debe actualizarse y dejar claro que autonomia homologada y autonomia real no siempre coinciden.",
          }
        : {
            lens:
              "En inteligencia artificial, lo importante no es que una herramienta sea nueva, sino que resuelva una tarea concreta para alguien en Espana: estudiar, trabajar, crear contenido, organizar documentos o ahorrar tiempo en el movil y el ordenador. Una app puede sonar espectacular y aun asi no aportar nada si el resultado requiere tanta correccion como hacerlo manualmente.",
            checks:
              "La prueba minima deberia ser sencilla: definir una tarea, usar la herramienta durante unos minutos, revisar calidad, privacidad, limites gratis y coste mensual. Tambien conviene comprobar si funciona bien en espanol, si permite exportar el resultado y si el usuario conserva control sobre los datos. Sin esa comprobacion, la recomendacion queda demasiado debil.",
            affiliate:
              "Cuando haya herramientas de pago, la recomendacion debe explicar el caso de uso y no vender la suscripcion como solucion universal. Para la mayoria de lectores, la mejor decision inicial es probar el plan gratuito, guardar ejemplos utiles y pagar solo si la herramienta elimina una tarea repetida varias veces por semana.",
          };
  const content = [
    `Este articulo parte de una senal reciente detectada en ${signal.publisher}. La idea no es copiar la noticia original, sino convertirla en una guia util para lectores en Espana con contexto, riesgos y proximos pasos concretos. El punto de partida es ${baseTitle}, pero la pregunta editorial es mas practica: que cambia para una persona que busca ahorrar dinero, tomar una decision mejor o entender si merece la pena dedicar tiempo a este tema.`,
    blogContext.lens,
    "La primera lectura debe ser prudente. Muchas tendencias llegan con titulares rapidos, cifras incompletas o comparaciones pensadas para generar clics. Por eso este sistema editorial intenta convertir cada senal en una pieza accionable: que se sabe, que falta por confirmar, para quien puede ser util y que deberia revisar el lector antes de actuar. Ese enfoque reduce el riesgo de publicar ruido y ayuda a construir paginas mas duraderas para buscadores.",
    blogContext.checks,
    "El contexto local marca la diferencia. En Espana cambian las tiendas disponibles, los impuestos, la garantia, los plazos de envio, los programas de ayuda y hasta el vocabulario que usa la gente al buscar. Un contenido traducido sin adaptar suele quedarse corto porque no responde dudas reales: donde comprar, cuanto cuesta en euros, que alternativa hay aqui y que condicion puede hacer que la recomendacion no sirva.",
    "Tambien conviene mirar la intencion de busqueda. Si alguien llega desde Google buscando una comparativa, necesita criterios claros y no solo una noticia resumida. Si llega desde Discover, probablemente necesita una explicacion rapida que le diga por que deberia importarle. Si llega desde una oferta, quiere saber si el precio es bueno ahora o si puede esperar. El articulo debe cubrir esas tres situaciones sin prometer mas de lo que puede demostrar.",
    blogContext.affiliate,
    "Para decidir rapido, la regla editorial es esta: si el tema afecta a precio, ahorro de tiempo, productividad o coste de uso, merece seguimiento. Si solo depende de rumores o datos no verificables, se marca como pendiente y se actualiza cuando aparezcan fuentes mejores. Esta diferencia es importante para AdSense y para SEO, porque un sitio con demasiadas piezas superficiales termina pareciendo automatico aunque use buenas plantillas.",
    rewrite
      ? "Revision IA: se ha reforzado el contexto local, reducido el tono promocional, anadido mas criterios practicos y eliminado cualquier afirmacion que pudiera sonar absoluta sin datos. La version final prioriza utilidad, claridad y prudencia editorial antes que velocidad de publicacion."
      : "Este contenido queda preparado para actualizacion cuando aparezcan precios, pruebas, datos oficiales o nuevas ofertas relacionadas. Si el tema empieza a recibir impresiones en Search Console, el siguiente paso sera convertirlo en una guia mas completa con enlaces internos, preguntas frecuentes ampliadas y comparaciones especificas.",
  ];

  return {
    slug,
    blog: blog.slug,
    status: "ai_review",
    seoTitle,
    discoverTitle:
      signal.blog === "chollostech"
        ? `Antes de comprar: ${baseTitle}`.slice(0, 78)
        : baseTitle.length > 68
          ? `${baseTitle.slice(0, 65)}...`
          : baseTitle,
    metaDescription: `Analisis practico para Espana sobre ${baseTitle}: contexto local, riesgos, fuentes y recomendacion clara antes de decidir.`,
    category: signal.category || blog.categories[0],
    editorId: blog.editorId,
    tags: [...new Set([signal.publisher, ...blog.recurringTopics.slice(0, 4)])],
    publishedAt: today,
    updatedAt: today,
    heroImage: getPoolImage({
      blog: blog.slug,
      slug,
      seoTitle: seoTitle,
      category: signal.category || blog.categories[0],
      tags: [...new Set([signal.publisher, ...blog.recurringTopics.slice(0, 4)])],
    }),
    summary: `Guia breve y util sobre ${baseTitle}, adaptada a Espana y revisada para evitar contenido generico.`,
    readMinutes: Math.max(3, Math.ceil(content.join(" ").split(/\s+/).length / 220)),
    content,
    faqs: [
      {
        question: "Por que importa este tema?",
        answer:
          "Importa si cambia una decision de compra, ahorro, productividad o uso diario para lectores en Espana.",
      },
      {
        question: "Debo actuar ahora?",
        answer:
          "Solo si hay datos verificables, precio claro o una ventaja concreta. Si no, conviene guardar la referencia y esperar actualizacion.",
      },
    ],
    sources: [
      {
        title: signal.title,
        publisher: signal.publisher,
        url: signal.url,
      },
    ],
    affiliates: affiliateFor(blog.slug, baseTitle),
    schemaType: "FAQPage",
    generatedBy: "ai",
    reviewStatus: "pending",
    automationRunId: runId,
    sourceSignals: [signal.id],
  };
}

async function expandArticleContent(
  article: Article,
  targetWords = MIN_WORD_TARGET + 80,
): Promise<string[]> {
  if (!process.env.OPENAI_API_KEY) return article.content;

  const currentWords = countWords(article.content);
  const needed = targetWords - currentWords;
  if (needed <= 0) return article.content;

  const prompt = `El siguiente articulo tiene ${currentWords} palabras pero necesita al menos ${targetWords}.
Titulo: ${article.seoTitle}
Blog: ${article.blog}
Contenido actual (JSON array de parrafos):
${JSON.stringify(article.content)}

INSTRUCCIONES:
1. Devuelve SOLO un JSON array de strings (parrafos).
2. Mantén TODOS los parrafos existentes intactos (no borres ni acortes nada).
3. Añade ${Math.max(2, Math.ceil(needed / 80))} parrafos NUEVOS intercalados o al final.
4. Los parrafos nuevos deben aportar: ejemplos concretos para Espana, datos de contexto, criterios practicos, riesgos o alternativas.
5. NO repitas ideas que ya estan en el texto. NO uses frases genericas como "es interesante" o "es importante destacar".
6. El resultado final debe tener al menos ${targetWords} palabras EN TOTAL.
7. Cada parrafo nuevo debe tener entre 60 y 120 palabras.
8. Idioma: espanol de Espana.`;

  try {
    const text = await requestWriterJson(prompt, 2500);
    if (!text) return article.content;
    const jsonMatch = /\[[\s\S]*\]/.exec(text);
    if (!jsonMatch) {
      const objMatch = /\{[\s\S]*\}/.exec(text);
      if (objMatch) {
        const obj = JSON.parse(objMatch[0]);
        if (Array.isArray(obj.content)) return obj.content;
        if (Array.isArray(obj.paragraphs)) return obj.paragraphs;
        if (Array.isArray(obj.parrafos)) return obj.parrafos;
      }
      return article.content;
    }
    const expanded = JSON.parse(jsonMatch[0]) as string[];
    if (Array.isArray(expanded) && countWords(expanded) >= currentWords) {
      return expanded;
    }
    return article.content;
  } catch {
    return article.content;
  }
}

export { expandArticleContent };

export async function writeArticleFromSignal(
  signal: SourceSignal,
  runId: string,
  rewrite = false,
  recentArticles: RecentEditorialBrief[] = [],
) {
  if (!process.env.OPENAI_API_KEY) return fallbackArticle(signal, runId, rewrite);

  const fallback = fallbackArticle(signal, runId, rewrite);
  const prompt = `Devuelve SOLO JSON valido para un articulo Article.
Tema: ${signal.title}
Blog: ${signal.blog}
Fuente: ${signal.publisher} ${signal.url}
Idioma: espanol de Espana.
Playbook editorial para esta fuente: ${sourcePlaybookFor(signal.publisher)}
Playbook de titulares aprendido de competidores espanoles: ${headlinePlaybookFor(signal.blog)}
${recentEditorialMemoryPrompt(recentArticles)}

OBJETIVO: Crear una pieza ORIGINAL de al menos ${MIN_WORD_TARGET} palabras para lectores en Espana. No traduzcas ni resumas literalmente. Usa la fuente solo como punto de partida.

TITULARES OBLIGATORIOS:
- seoTitle: 62 a 96 caracteres, con palabra clave clara, contexto de Espana cuando aplique y una tension honesta que invite a leer.
- discoverTitle: 48 a 74 caracteres, mas directo y curioso que el SEO, pensado para portada/Discover. Debe poder leerse como una promesa concreta.
- No empieces con el nombre de la fuente salvo que sea imprescindible.
- No uses titulos planos tipo "Guia practica sobre..." ni "Analisis de...".
- Usa como patrones validos: "X: cuando compensa y cuando no", "X cambia desde hoy: que debes revisar", "Parece X, pero Y", "Si usas X, este ajuste importa", "Antes de comprar X, mira esto".
- La curiosidad debe resolverse en el articulo; no prometas nada que el contenido no explique.

ESTRUCTURA OBLIGATORIA del campo "content" (array de 9 a 13 parrafos):
1. Apertura directa (80-100 palabras): que cambia o por que importa AHORA en Espana.
2. Contexto de la señal (70-90 palabras): de donde viene la noticia y que sabemos con certeza.
3. Analisis del mercado español (80-100 palabras): precios en euros, tiendas donde se encuentra, disponibilidad real.
4. Criterios practicos para decidir (80-100 palabras): que debe mirar el lector antes de actuar.
5. Comparativa o alternativa (70-90 palabras): con que se compara y por que podria ser mejor o peor opcion.
6. Riesgos y limitaciones (70-90 palabras): que puede salir mal, que falta por confirmar.
7. Para quien SI merece la pena (60-80 palabras): perfil concreto del comprador/usuario ideal.
8. Para quien NO merece la pena (60-80 palabras): cuando es mejor esperar o buscar otra cosa.
9. Cuando actuar (60-80 palabras): momento adecuado para comprar/usar/probar.
10-13. Parrafos adicionales de profundidad: experiencia de uso, mantenimiento, garantia, comparacion de tiendas, etc.

CADA PARRAFO debe tener entre 60 y 120 palabras. NO escribas parrafos de una sola frase.

REGLAS E-E-A-T OBLIGATORIAS:
1. Original y con contexto local real (ciudades, tiendas, normativas españolas).
2. NO seas generico. Cada parrafo debe aportar informacion que el lector NO encontraria en cualquier otro blog.
3. ANTI-ALUCINACION: NUNCA inventes precios exactos, fechas de lanzamiento, kilometraje o specs si no estan en la señal. Di "pendiente de confirmacion" o "revisar en la web oficial".
4. NO uses clickbait. NO uses: "increible", "brutal", "revolucionario", "no vas a creer".
5. Si la fuente es internacional, explica que debe verificarse disponibilidad y precio en Espana.
6. Tono de editor humano: concreto, sobrio, con criterio. Como si un periodista tech español lo escribiera.
7. Las FAQs deben ser ESPECIFICAS al tema, no genericas. Minimo 3 FAQs con respuestas de 2-3 frases.

REGLA CRITICA DE COMPRA Y AFILIADOS:
- Si el tema habla de comprar, ofertas, precios, modelos, comparativas, bicicletas, moviles, portatiles, SSD, monitores, patinetes, cargadores o accesorios, incluye "productPicks".
- productPicks debe tener 3 a 5 opciones utiles. Cada opcion: name, bestFor, price, store, pros(array), cons(array), url. El campo image es opcional; si no lo tienes, omite image.
- Si mencionas un modelo concreto en el texto, debe existir un productPick para ese modelo o para una busqueda equivalente.
- No inventes precios exactos. Usa "Consultar precio", "Desde X si la fuente lo confirma" o un rango si la senal lo permite.
- Usa URLs de busqueda o tienda cuando no tengas enlace exacto. Prioriza Amazon Espana para monetizacion activa; usa PcComponentes, MediaMarkt o Decathlon solo cuando encaje mejor.
- El articulo debe responder a la pregunta: "donde miro el precio ahora sin salir a buscar por mi cuenta?".

REGLA CRITICA DE LONGITUD:
- El campo "content" DEBE sumar al menos ${MIN_WORD_TARGET} palabras en total.
- Si sumas todos los parrafos y no llegas a ${MIN_WORD_TARGET}, anade mas parrafos de profundidad.
- Prefiero un articulo de 800 palabras que uno de 650. No escatimes.

Campos requeridos: seoTitle, discoverTitle, metaDescription, summary, content(array 9-13 parrafos), faqs(array 3-5 question/answer), tags(array 4-6 tags), productPicks(array si hay intencion de compra).`;

  try {
    const text = await requestWriterJson(prompt, 4200);
    if (!text) return fallback;
    const jsonMatch = /\{[\s\S]*\}/.exec(text);
    if (!jsonMatch) return fallback;
    const parsed = JSON.parse(jsonMatch[0]) as Partial<Article>;

    const finalSlug = slugify(parsed.seoTitle || fallback.seoTitle);
    let content = Array.isArray(parsed.content) ? parsed.content : fallback.content;
    const productPicks = normalizeProductPicks(
      Array.isArray(parsed.productPicks) ? parsed.productPicks : fallback.productPicks,
    );

    // Auto-expand if GPT returned fewer words than target
    if (countWords(content) < MIN_WORD_TARGET) {
      const tempArticle = { ...fallback, content, seoTitle: parsed.seoTitle || fallback.seoTitle };
      content = await expandArticleContent(tempArticle);
    }

    return {
      ...fallback,
      seoTitle: parsed.seoTitle || fallback.seoTitle,
      discoverTitle: parsed.discoverTitle || fallback.discoverTitle,
      metaDescription: parsed.metaDescription || fallback.metaDescription,
      summary: parsed.summary || fallback.summary,
      content,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : fallback.faqs,
      tags: Array.isArray(parsed.tags) ? parsed.tags : fallback.tags,
      productPicks: productPicks.length ? productPicks : fallback.productPicks,
      slug: finalSlug,
      heroImage: getPoolImage({
        blog: fallback.blog,
        slug: finalSlug,
        seoTitle: parsed.seoTitle || fallback.seoTitle,
        category: fallback.category,
        tags: Array.isArray(parsed.tags) ? parsed.tags : fallback.tags,
      }),
      readMinutes: Math.max(
        3,
        Math.ceil(content.join(" ").split(/\s+/).length / 220),
      ),
    } satisfies Article;
  } catch {
    return fallback;
  }
}
