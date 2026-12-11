import type { Article, Blog, Editor, EditorialIdea } from "./types";

export const siteConfig = {
  name: "La Mejor Eleccion",
  description:
    "Guias claras para comprar tecnologia, usar IA y entender el coche electrico en Espana.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.lamejoreleccion.es",
  locale: "es_ES",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contacto@lamejoreleccion.es",
};

export const blogs: Blog[] = [
  {
    slug: "chollostech",
    name: "ChollosTech Espana",
    tagline: "Ofertas tech verificadas antes de comprar.",
    niche: "Ofertas de tecnologia",
    description:
      "Chollos, comparativas y guias de compra para moviles Xiaomi, portatiles gaming, SSD, smart TVs y accesorios en tiendas espanolas.",
    audience:
      "Usuarios en Espana que quieren comprar tecnologia con buena relacion calidad-precio.",
    accent: "#14b8a6",
    priority: "alta",
    cadence: "3 articulos/dia durante los primeros 30 dias",
    monetization: ["Afiliados", "AdSense", "newsletter de chollos"],
    categories: ["Moviles", "Portatiles", "Gaming", "Smart TV", "Ofertas"],
    recurringTopics: [
      "Xiaomi",
      "POCO",
      "iPhone",
      "RTX",
      "SSD",
      "PcComponentes",
      "MediaMarkt",
      "Amazon Espana",
    ],
    sources: ["Xataka Seleccion", "Compradiccion", "Chollometro", "PcComponentes"],
    editorId: "lucia-ramos",
  },
  {
    slug: "ia-facil",
    name: "IA Facil Espana",
    tagline: "IA practica para estudiar, trabajar y crear.",
    niche: "Inteligencia artificial practica",
    description:
      "Tutoriales y guias simples sobre ChatGPT, Gemini, automatizaciones, apps de IA, productividad y herramientas gratuitas.",
    audience:
      "Personas no tecnicas que quieren usar IA en Android, Windows, estudios o trabajo diario.",
    accent: "#7c3aed",
    priority: "alta",
    cadence: "2 articulos/dia durante los primeros 30 dias",
    monetization: ["AdSense", "afiliados SaaS", "pack de prompts"],
    categories: ["Tutoriales", "Apps", "Prompts", "Productividad", "Automatizacion"],
    recurringTopics: ["ChatGPT", "Gemini", "Android", "Windows", "prompts", "apps gratis"],
    sources: ["Google Trends", "blogs oficiales", "Reddit", "Product Hunt"],
    editorId: "marcos-vega",
  },
  {
    slug: "coche-electrico",
    name: "Coche Electrico Barato",
    tagline: "Autonomia, ayudas y coste real antes de comprar.",
    niche: "Coches electricos accesibles",
    description:
      "Guias para entender coches electricos baratos en Espana, autonomia real, coste por kilometro, carga y ayudas disponibles.",
    audience:
      "Conductores en Espana que estan comparando electricos pequenos o quieren reducir coste de combustible.",
    accent: "#f59e0b",
    priority: "media",
    cadence: "1 articulo/dia durante los primeros 30 dias",
    monetization: ["AdSense", "afiliados indirectos", "comparadores futuros"],
    categories: ["Modelos", "Autonomia", "Carga", "Ayudas", "Coste real"],
    recurringTopics: [
      "electricos baratos",
      "autonomia real",
      "coste por km",
      "ayudas MOVES",
      "carga domestica",
    ],
    sources: ["Motorpasion", "El Pais Motor", "ANFAC", "IDAE"],
    editorId: "ana-soler",
  },
];

export const editors: Editor[] = [
  {
    id: "lucia-ramos",
    name: "Lucia Ramos",
    role: "Editora de compras tech",
    bio: "Especialista editorial en guias de compra, ofertas y comparativas de moviles, portatiles y accesorios para lectores en Espana.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=320&q=80",
    expertise: ["ofertas", "smartphones", "portatiles", "afiliados"],
  },
  {
    id: "marcos-vega",
    name: "Marcos Vega",
    role: "Editor de IA practica",
    bio: "Cubre herramientas de IA, productividad, Android, Windows y automatizacion con foco en usos concretos para estudiantes y profesionales.",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=320&q=80",
    expertise: ["IA", "Gemini", "ChatGPT", "productividad"],
  },
  {
    id: "ana-soler",
    name: "Ana Soler",
    role: "Editora de movilidad electrica",
    bio: "Analiza coste real, autonomia, carga y decisiones de compra para coches electricos accesibles en Espana.",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=320&q=80",
    expertise: ["coche electrico", "autonomia", "carga", "coste real"],
  },
];

export function getEditor(id?: string) {
  return editors.find((editor) => editor.id === id) ?? editors[0];
}

export const articles: Article[] = [
  {
    slug: "mejores-moviles-xiaomi-menos-300-euros",
    blog: "chollostech",
    status: "published",
    seoTitle: "Mejores moviles Xiaomi por menos de 300 euros en Espana",
    discoverTitle:
      "El movil Xiaomi que merece la pena si no quieres pasar de 300 euros",
    metaDescription:
      "Guia evergreen para elegir un Xiaomi barato en Espana: pantalla, bateria, camara, potencia y tiendas donde revisar ofertas.",
    category: "Moviles",
    editorId: "lucia-ramos",
    tags: ["Xiaomi", "POCO", "moviles baratos", "ofertas"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=80",
    summary:
      "La mejor compra no es el Xiaomi mas barato: es el que combina bateria, pantalla y actualizaciones sin subir de 300 euros.",
    readMinutes: 5,
    schemaType: "Article",
    content: [
      "La gama media de Xiaomi y POCO cambia rapido, pero el criterio de compra se mantiene estable: una pantalla decente, bateria amplia, carga rapida, 5G si lo necesitas y una camara que no arruine las fotos de noche.",
      "Para un presupuesto inferior a 300 euros, conviene mirar primero modelos con 8 GB de RAM, 256 GB de almacenamiento y bateria por encima de 5.000 mAh. Si aparece una oferta con procesador mas potente, la prioridad sube, pero no merece pagar mas solo por una ficha tecnica larga.",
      "Antes de comprar, compara precio real entre Amazon Espana, PcComponentes, MediaMarkt y la tienda oficial. Las ofertas buenas suelen durar poco y a veces el mismo modelo cambia de precio varias veces en una semana.",
      "Este tipo de guia debe actualizarse cada semana: si un modelo deja de estar rebajado, baja de prioridad; si aparece un POCO con mejor procesador al mismo precio, se mueve al primer bloque.",
    ],
    faqs: [
      {
        question: "Que Xiaomi barato conviene comprar?",
        answer:
          "El que tenga equilibrio entre bateria, pantalla, RAM y garantia en Espana. Evita decidir solo por megapixeles.",
      },
      {
        question: "Merece la pena esperar a una oferta?",
        answer:
          "Si no tienes urgencia, si. En tecnologia de consumo las bajadas de precio semanales pueden cambiar la recomendacion.",
      },
    ],
    sources: [
      {
        title: "Ofertas de moviles y tecnologia",
        publisher: "Xataka Seleccion",
        url: "https://www.xataka.com/categoria/cazando-gangas",
      },
      {
        title: "Comunidad de descuentos en Espana",
        publisher: "Chollometro",
        url: "https://www.chollometro.com/",
      },
    ],
    affiliates: [
      {
        store: "Amazon Espana",
        label: "Ver ofertas Xiaomi",
        url: "https://www.amazon.es/s?k=xiaomi+movil",
        note: "Sustituir por enlace de afiliado cuando la cuenta este aprobada.",
      },
      {
        store: "PcComponentes",
        label: "Comparar moviles",
        url: "https://www.pccomponentes.com/smartphone-moviles",
        note: "Usar enlace propio del programa si se aprueba.",
      },
    ],
  },
  {
    slug: "portatil-gaming-barato-rtx-que-mirar",
    blog: "chollostech",
    status: "published",
    seoTitle: "Portatil gaming barato con RTX: que mirar antes de comprar",
    discoverTitle: "La trampa de los portatiles gaming baratos no esta en la grafica",
    metaDescription:
      "Checklist para comprar portatil gaming barato en Espana: GPU, potencia real, pantalla, refrigeracion, RAM y ofertas.",
    category: "Portatiles",
    editorId: "lucia-ramos",
    tags: ["portatil gaming", "RTX", "PcComponentes", "ofertas"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1400&q=80",
    summary:
      "Dos portatiles con la misma RTX pueden rendir distinto. La clave esta en potencia, refrigeracion y pantalla.",
    readMinutes: 6,
    schemaType: "Article",
    content: [
      "En portatiles gaming, la tarjeta grafica no cuenta toda la historia. Dos equipos con una RTX similar pueden tener limites de potencia distintos, y eso cambia los FPS reales.",
      "Para comprar con criterio, revisa la potencia de la GPU, el procesador, si la RAM es ampliable, el tipo de panel y la refrigeracion. Una oferta muy agresiva puede salir cara si la pantalla es floja o el equipo se calienta demasiado.",
      "El rango interesante para presupuestos ajustados suele aparecer en campanas de Amazon, PcComponentes y MediaMarkt. La pagina debe actualizarse cuando cambien precios y disponibilidad.",
    ],
    faqs: [
      {
        question: "La RTX es lo mas importante?",
        answer:
          "Es importante, pero no suficiente. Tambien importan potencia configurada, refrigeracion, RAM y pantalla.",
      },
    ],
    sources: [
      {
        title: "Archivo de ofertas de tecnologia",
        publisher: "Xataka",
        url: "https://www.xataka.com/archivos/2026/4",
      },
    ],
    affiliates: [
      {
        store: "PcComponentes",
        label: "Ver portatiles gaming",
        url: "https://www.pccomponentes.com/portatiles/gaming",
        note: "Pendiente de afiliado.",
      },
    ],
  },
  {
    slug: "mejores-herramientas-ia-gratis-estudiar",
    blog: "ia-facil",
    status: "published",
    seoTitle: "Mejores herramientas de IA gratis para estudiar en 2026",
    discoverTitle: "Cinco usos de IA que ahorran horas si estas estudiando",
    metaDescription:
      "Guia practica en espanol para usar IA gratis al estudiar: resumenes, mapas, tests, explicaciones y plan semanal.",
    category: "Tutoriales",
    editorId: "marcos-vega",
    tags: ["IA gratis", "estudiar", "prompts", "productividad"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80",
    summary:
      "La IA ayuda mas cuando convierte apuntes en acciones: preguntas, repasos, resumenes y calendario.",
    readMinutes: 5,
    schemaType: "FAQPage",
    content: [
      "Para estudiar con IA, el error comun es pedir 'explicame este tema'. Funciona mejor dividir el trabajo: primero resumen, despues preguntas, despues lagunas y finalmente un plan de repaso.",
      "Una rutina util es subir o pegar apuntes, pedir una explicacion por niveles, generar diez preguntas tipo examen y pedir una tabla de estudio para siete dias.",
      "No conviene confiar a ciegas en la respuesta. La IA puede inventar datos, asi que el material final debe compararse con apuntes, libros o fuentes oficiales.",
    ],
    faqs: [
      {
        question: "Puedo estudiar solo con IA?",
        answer:
          "No es recomendable. Usala como tutor y organizador, pero valida conceptos con fuentes del curso.",
      },
      {
        question: "Que prompt sirve para empezar?",
        answer:
          "Pide: 'Convierte estos apuntes en resumen, 10 preguntas de examen y un plan de repaso de 7 dias'.",
      },
    ],
    sources: [
      {
        title: "Google Trends Espana",
        publisher: "Google",
        url: "https://trends.google.com/trending?geo=ES&hl=es",
      },
    ],
  },
  {
    slug: "gemini-android-google-discover-ia-movil",
    blog: "ia-facil",
    status: "published",
    seoTitle: "Gemini en Android: usos practicos para el movil en Espana",
    discoverTitle: "Tu movil Android ya puede hacer mas cosas con IA: por donde empezar",
    metaDescription:
      "Usos practicos de Gemini y asistentes IA en Android: resumenes, busquedas, calendario, notas y productividad diaria.",
    category: "Apps",
    editorId: "marcos-vega",
    tags: ["Gemini", "Android", "Google Discover", "movil"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1616410011236-7a42121dd981?auto=format&fit=crop&w=1400&q=80",
    summary:
      "El valor de la IA movil no esta en trucos sueltos, sino en reducir pasos repetidos durante el dia.",
    readMinutes: 4,
    schemaType: "Article",
    content: [
      "En Android, la IA empieza a ser util cuando se conecta con tareas pequenas: resumir una pagina, redactar una respuesta, organizar una lista o convertir una idea en pasos concretos.",
      "Para usuarios de Xiaomi y otros moviles Android, Google Discover tambien influye en que noticias aparecen al deslizar en la pantalla principal. Eso refuerza la oportunidad de publicar contenido claro, reciente y bien titulado.",
      "El enfoque editorial debe evitar titulares exagerados. Google Discover puede enviar trafico, pero tambien castiga patrones repetidos y promesas que el articulo no cumple.",
    ],
    faqs: [
      {
        question: "Google Discover es lo mismo que Google News?",
        answer:
          "No. Discover es un feed personalizado basado en intereses, actividad y ubicacion; News funciona mas como agregador de noticias.",
      },
    ],
    sources: [
      {
        title: "Google Discover en Xiaomi",
        publisher: "Xiaomi Support",
        url: "https://www.mi.com/uk/support/faq/details/KA-507682/",
      },
    ],
  },
  {
    slug: "coches-electricos-baratos-espana-25000-euros",
    blog: "coche-electrico",
    status: "published",
    seoTitle: "Coches electricos baratos en Espana por menos de 25.000 euros",
    discoverTitle: "El coche electrico barato empieza a tener sentido en Espana",
    metaDescription:
      "Guia para entender que mirar en coches electricos baratos: autonomia real, carga, ayudas, ciudad y coste total.",
    category: "Modelos",
    editorId: "ana-soler",
    tags: ["coche electrico", "barato", "autonomia", "Espana"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80",
    summary:
      "Por debajo de 25.000 euros, la compra debe evaluarse por uso real: ciudad, carga domestica y coste por kilometro.",
    readMinutes: 6,
    schemaType: "Article",
    content: [
      "El coche electrico barato no se decide solo por precio de compra. La autonomia real, el acceso a carga, los trayectos habituales y las ayudas disponibles cambian por completo el calculo.",
      "Para ciudad y desplazamientos diarios, un electrico pequeno puede ahorrar combustible y mantenimiento. Para viajes frecuentes, hay que mirar velocidad de carga, red disponible y autonomia en autovia.",
      "La pagina debe mantenerse viva: precios, versiones y ayudas cambian. El valor para el lector esta en explicar el coste real, no en repetir la ficha tecnica del fabricante.",
    ],
    faqs: [
      {
        question: "Cuanta autonomia necesito?",
        answer:
          "Para uso urbano puede bastar menos autonomia que para viajar. Calcula tus kilometros semanales y margen de seguridad.",
      },
      {
        question: "Es mejor cargar en casa?",
        answer:
          "Si tienes plaza y tarifa adecuada, suele ser la forma mas barata y comoda de usar un electrico.",
      },
    ],
    sources: [
      {
        title: "Electricos por debajo de 25.000 euros",
        publisher: "Cadena SER",
        url: "https://cadenaser.com/andalucia/2026/03/26/los-electricos-por-debajo-de-25000-euros-aceleran-la-transformacion-del-mercado-ser-malaga/",
      },
    ],
  },
  {
    slug: "cuanto-cuesta-cargar-coche-electrico",
    blog: "coche-electrico",
    status: "published",
    seoTitle: "Cuanto cuesta cargar un coche electrico en casa",
    discoverTitle: "La cuenta sencilla para saber si un electrico te ahorra dinero",
    metaDescription:
      "Calcula el coste de cargar un coche electrico en casa y comparalo con gasolina usando kWh, consumo y kilometros.",
    category: "Coste real",
    editorId: "ana-soler",
    tags: ["carga", "coste por km", "electricos", "calculadora"],
    publishedAt: "2026-05-01",
    updatedAt: "2026-05-01",
    heroImage:
      "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?auto=format&fit=crop&w=1400&q=80",
    summary:
      "La formula basica es simple: consumo kWh/100 km multiplicado por precio del kWh.",
    readMinutes: 4,
    schemaType: "FAQPage",
    content: [
      "Para estimar el coste por 100 km, multiplica el consumo del coche por el precio del kWh. Si consume 15 kWh/100 km y pagas 0,18 euros/kWh, el coste aproximado es 2,70 euros cada 100 km.",
      "La comparacion con gasolina depende del precio por litro y consumo real. Por eso conviene usar una calculadora con tus propios datos, no una media generica.",
    ],
    faqs: [
      {
        question: "La carga publica cuesta igual?",
        answer:
          "No. La carga publica rapida suele ser mas cara que cargar en casa.",
      },
    ],
    sources: [
      {
        title: "Datos de movilidad electrica",
        publisher: "IDAE",
        url: "https://www.idae.es/",
      },
    ],
  },
];

export const editorialIdeas: EditorialIdea[] = [
  {
    title: "Amazon Prime Day 2026 en Espana: que productos tech vigilar",
    blog: "chollostech",
    category: "Ofertas",
    angle: "Lista viva de categorias con mas potencial de rebaja y afiliado.",
    demand: 9,
    buyingIntent: 10,
    freshness: 9,
    competitionGap: 5,
    affiliatePotential: 10,
    discoverPotential: 8,
  },
  {
    title: "Mejores prompts para estudiar oposiciones con IA",
    blog: "ia-facil",
    category: "Prompts",
    angle: "Plantillas practicas sin entrar en asesoramiento legal o academico sensible.",
    demand: 8,
    buyingIntent: 6,
    freshness: 8,
    competitionGap: 7,
    affiliatePotential: 6,
    discoverPotential: 7,
  },
  {
    title: "Coche electrico vs gasolina: calculo real para 12.000 km al ano",
    blog: "coche-electrico",
    category: "Coste real",
    angle: "Articulo con calculadora embebida y supuestos editables.",
    demand: 7,
    buyingIntent: 8,
    freshness: 7,
    competitionGap: 6,
    affiliatePotential: 5,
    discoverPotential: 7,
  },
  {
    title: "Portatiles con RTX en oferta: como detectar un chollo real",
    blog: "chollostech",
    category: "Gaming",
    angle: "Checklist tecnica + enlaces a busquedas de tiendas.",
    demand: 8,
    buyingIntent: 9,
    freshness: 8,
    competitionGap: 6,
    affiliatePotential: 9,
    discoverPotential: 7,
  },
];

export function getBlog(slug: string) {
  return blogs.find((blog) => blog.slug === slug);
}

export function getArticlesByBlog(blogSlug: string, includeUnpublished = false) {
  return articles
    .filter(
      (article) =>
        article.blog === blogSlug &&
        (includeUnpublished || article.status === "published"),
    )
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

export function getArticle(blogSlug: string, slug: string) {
  return articles.find(
    (article) =>
      article.blog === blogSlug &&
      article.slug === slug &&
      article.status === "published",
  );
}

export function getIdeaScore(idea: EditorialIdea) {
  return (
    idea.demand +
    idea.buyingIntent +
    idea.freshness +
    idea.competitionGap +
    idea.affiliatePotential +
    idea.discoverPotential
  );
}
