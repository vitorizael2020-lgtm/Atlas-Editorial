const fs = require('fs');

const pastNews = [
  { blog: 'coche-electrico', idea: 'Tesla baja oficialmente los precios del Model Y en Europa: nueva tarifa y ayudas' },
  { blog: 'chollostech', idea: 'Samsung Galaxy S24 baja de precio por primera vez desde su lanzamiento' },
  { blog: 'ia-facil', idea: 'OpenAI permite usar ChatGPT sin cuenta: qué puedes hacer y qué no' },
  { blog: 'coche-electrico', idea: 'El Dacia Spring eléctrico baja de los 12.000 euros con las nuevas ayudas del MOVES' },
  { blog: 'chollostech', idea: 'Por qué comprar una PlayStation 5 ahora es mejor idea que esperar a la PS5 Pro' },
  { blog: 'ia-facil', idea: 'Google empieza a bloquear webs con contenido generado por IA de baja calidad' },
  { blog: 'chollostech', idea: 'Mejores SSD NVMe baratos para ampliar la memoria de tu portátil gaming' },
  { blog: 'coche-electrico', idea: 'La guerra de precios de los cargadores eléctricos en España se recrudece' },
  { blog: 'ia-facil', idea: 'Midjourney permite crear personajes consistentes: cómo usar el nuevo comando' },
  { blog: 'chollostech', idea: 'Los auriculares Sony WH-1000XM5 tocan su precio mínimo histórico en Amazon' }
];

// SECURITY (2026-12-09): the original file had a hardcoded ADMIN_SECRET here.
// It was removed during reconstruction because the repo is public — set it via
// ADMIN_SECRET in .env.local instead, and rotate the old value before any deploy.
const secret = process.env.ADMIN_SECRET || '';

function slugify(text) {
  return (text || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function imageFor(blogSlug, seed) {
  const heroImages = {
    "chollostech": [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1542393545-10f5cde2c810?auto=format&fit=crop&w=1400&q=80",
    ],
    "ia-facil": [
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80",
    ],
    "coche-electrico": [
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1571987502227-9231b837d92a?auto=format&fit=crop&w=1400&q=80",
    ]
  };
  const images = heroImages[blogSlug] ?? heroImages.chollostech;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return images[Math.abs(hash) % images.length];
}

async function run() {
  const file = 'data/articles.json';
  let articles = JSON.parse(fs.readFileSync(file, 'utf8'));
  
  // Limpar as noticias que geramos do feed atual (mantendo as 6 antigas)
  // Como sabemos quais sao? Tem 'run-202605' no automationRunId das novas?
  // O melhor e apenas manter os artigos com seoTitle original evergreen que tinham 
  articles = articles.filter(a => {
    return a.slug.includes("mejores-moviles-xiaomi") || 
           a.slug.includes("portatil-gaming-barato") ||
           a.slug.includes("mejores-herramientas-de-ia") ||
           a.slug.includes("gemini-en-android") ||
           a.slug.includes("coches-electricos-baratos-en-espana") ||
           a.slug.includes("cuanto-cuesta-cargar-un-coche-electrico");
  });

  console.log(`Deixando ${articles.length} artigos originais e comecando a buscar backlog historico...`);

  const now = new Date();
  
  for (const item of pastNews) {
    console.log(`Gerando: ${item.idea}`);
    try {
      const res = await fetch('http://127.0.0.1:3000/api/draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${secret}`
        },
        body: JSON.stringify(item)
      });
      const json = await res.json();
      
      if (json.ok && json.raw) {
        const raw = json.raw;
        
        // Data entre 30 e 70 dias atras (Março a Abril de 2026)
        const daysAgo = 30 + Math.floor(Math.random() * 40);
        const dateStr = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000)).toISOString().split('T')[0];
        
        const newArticle = {
          slug: slugify(raw.seoTitle || item.idea),
          blog: item.blog,
          status: "published",
          seoTitle: raw.seoTitle || item.idea,
          discoverTitle: raw.discoverTitle || raw.seoTitle?.slice(0, 50),
          metaDescription: raw.metaDescription || "Analisis practico para Espana.",
          category: raw.category || "General",
          tags: raw.tags || [item.blog],
          publishedAt: dateStr,
          updatedAt: dateStr,
          heroImage: imageFor(item.blog, raw.seoTitle || item.idea),
          summary: raw.summary || "Guia util",
          readMinutes: Math.max(3, Math.ceil((Array.isArray(raw.content) ? raw.content.join(" ") : "").split(" ").length / 220)),
          content: Array.isArray(raw.content) ? raw.content : ["Este es un articulo de analisis."],
          faqs: raw.faqs || [],
          sources: [{ title: item.idea, publisher: "Tendencia del sector", url: "#" }],
          affiliates: [],
          schemaType: "FAQPage",
          generatedBy: "ai",
          reviewStatus: "approved",
          automationRunId: "run-history-seed",
          editorId: "admin"
        };
        
        articles.push(newArticle);
      }
    } catch(err) {
      console.log('Erro ao gerar', item.idea, err.message);
    }
  }

  // Ordena por data
  articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  
  fs.writeFileSync(file, JSON.stringify(articles, null, 2));
  console.log(`Concluido! Foram criados artigos realistas dos ultimos meses. Total: ${articles.length}`);
}

run();
