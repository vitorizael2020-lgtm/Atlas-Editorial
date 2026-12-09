import type { Article, Blog } from "./types";
import { getPoolImage } from "./image-pool";

const coverWidth = 1600;
const coverHeight = 900;

const palettes: Record<
  string,
  { bg: string; bg2: string; panel: string; accent: string; ink: string; soft: string }
> = {
  chollostech: {
    bg: "#0f172a",
    bg2: "#115e59",
    panel: "#f8fafc",
    accent: "#14b8a6",
    ink: "#0f172a",
    soft: "#ccfbf1",
  },
  "ia-facil": {
    bg: "#18181b",
    bg2: "#4c1d95",
    panel: "#faf5ff",
    accent: "#7c3aed",
    ink: "#18181b",
    soft: "#ede9fe",
  },
  "coche-electrico": {
    bg: "#1c1917",
    bg2: "#92400e",
    panel: "#fffbeb",
    accent: "#f59e0b",
    ink: "#1c1917",
    soft: "#fef3c7",
  },
};

export function coverPathFor(blogSlug: string, slug: string) {
  return `/api/covers/${blogSlug}/${slug}`;
}

function unsplashPhoto(id: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=82`;
}

const stockPhotoRules: Record<string, { terms: string[]; urls: string[] }[]> = {
  chollostech: [
    {
      terms: ["iphone", "apple", "ios", "reacondicionado"],
      urls: [
        unsplashPhoto("photo-1592750475338-74b7b21085ab"),
        unsplashPhoto("photo-1542291026-7eec264c27ff"),
      ],
    },
    {
      terms: ["xiaomi", "poco", "redmi", "movil", "moviles", "samsung", "android", "smartphone"],
      urls: [
        unsplashPhoto("photo-1511707171634-5f897ff02aa9"),
        unsplashPhoto("photo-1616410011236-7a42121dd981"),
      ],
    },
    {
      terms: ["portatil", "gaming", "rtx", "steam", "rog", "playstation", "ps5", "consola"],
      urls: [
        unsplashPhoto("photo-1593640408182-31c70c8268f5"),
        unsplashPhoto("photo-1496181133206-80ce9b88a853"),
        unsplashPhoto("photo-1517336714731-489689fd1ca8"),
      ],
    },
    {
      terms: ["ssd", "disco", "almacenamiento", "nvme", "memoria"],
      urls: [
        unsplashPhoto("photo-1516321318423-f06f85e504b3"),
        unsplashPhoto("photo-1517336714731-489689fd1ca8"),
      ],
    },
    {
      terms: ["auriculares", "altavoz", "bluetooth", "sony", "bose", "jbl", "audio"],
      urls: [
        unsplashPhoto("photo-1505740420928-5e560c06d30e"),
        unsplashPhoto("photo-1545454675-3531b543be5d"),
        unsplashPhoto("photo-1542291026-7eec264c27ff"),
      ],
    },
    {
      terms: ["monitor", "teletrabajar", "pantalla", "smart-tv", "smart", "oled", "tv", "televisor"],
      urls: [
        unsplashPhoto("photo-1527443224154-c4a3942d3acf"),
        unsplashPhoto("photo-1593784991095-a205069470b6"),
        unsplashPhoto("photo-1497366754035-f200968a6e72"),
      ],
    },
    {
      terms: ["wifi", "mesh", "router", "repetidor", "internet"],
      urls: [
        unsplashPhoto("photo-1558494949-ef010cbdcc31"),
        unsplashPhoto("photo-1516321318423-f06f85e504b3"),
      ],
    },
    {
      terms: ["teclado", "raton", "mouse", "ergonomico", "silla", "oficina", "programar"],
      urls: [
        unsplashPhoto("photo-1587829741301-dc798b83add3"),
        unsplashPhoto("photo-1527864550417-7fd91fc51a46"),
        unsplashPhoto("photo-1497366754035-f200968a6e72"),
      ],
    },
    {
      terms: ["camara", "gopro", "accion", "fotografia"],
      urls: [
        unsplashPhoto("photo-1526170375885-4d8ecf77b99f"),
        unsplashPhoto("photo-1516035069371-29a1b244cc32"),
      ],
    },
    {
      terms: ["bicicleta", "freidora", "robot", "aspirador", "reloj", "garmin", "amazfit", "tablet"],
      urls: [
        unsplashPhoto("photo-1485965120184-e220f721d03e"),
        unsplashPhoto("photo-1516321318423-f06f85e504b3"),
        unsplashPhoto("photo-1527443224154-c4a3942d3acf"),
      ],
    },
  ],
  "ia-facil": [
    {
      terms: ["chatgpt", "gemini", "ia", "inteligencia", "prompt", "prompts", "automatizacion"],
      urls: [
        unsplashPhoto("photo-1498050108023-c5249f4df085"),
        unsplashPhoto("photo-1516321318423-f06f85e504b3"),
        unsplashPhoto("photo-1550751827-4bd374c3f58b"),
      ],
    },
    {
      terms: ["curriculum", "empleo", "trabajo", "productividad", "notion", "emails", "chrome"],
      urls: [
        unsplashPhoto("photo-1497366754035-f200968a6e72"),
        unsplashPhoto("photo-1531482615713-2afd69097998"),
        unsplashPhoto("photo-1553877522-43269d4ea984"),
      ],
    },
    {
      terms: ["estudiar", "idiomas", "aprender", "presentaciones", "powerpoint"],
      urls: [
        unsplashPhoto("photo-1456513080510-7bf3a84b82f8"),
        unsplashPhoto("photo-1516321318423-f06f85e504b3"),
        unsplashPhoto("photo-1553877522-43269d4ea984"),
      ],
    },
    {
      terms: ["imagenes", "midjourney", "dall", "personajes", "visual"],
      urls: [
        unsplashPhoto("photo-1526170375885-4d8ecf77b99f"),
        unsplashPhoto("photo-1498050108023-c5249f4df085"),
      ],
    },
  ],
  "coche-electrico": [
    {
      terms: ["tesla", "model", "renault", "dacia", "coche", "coches", "electrico", "electricos", "hibridos"],
      urls: [
        unsplashPhoto("photo-1593941707882-a5bba14938c7"),
        unsplashPhoto("photo-1503376780353-7e6692767b70"),
        unsplashPhoto("photo-1558618666-fcd25c85cd64"),
      ],
    },
    {
      terms: ["carga", "cargador", "garaje", "bateria", "autonomia", "kilometros"],
      urls: [
        unsplashPhoto("photo-1620891549027-942fdc95d3f5"),
        unsplashPhoto("photo-1593941707882-a5bba14938c7"),
      ],
    },
    {
      terms: ["patinete", "movilidad", "bicicleta", "ciudad"],
      urls: [
        unsplashPhoto("photo-1485965120184-e220f721d03e"),
        unsplashPhoto("photo-1500530855697-b586d89ba3ee"),
      ],
    },
  ],
};

const fallbackStockPhotos: Record<string, string[]> = {
  chollostech: [
    unsplashPhoto("photo-1511707171634-5f897ff02aa9"),
    unsplashPhoto("photo-1593640408182-31c70c8268f5"),
    unsplashPhoto("photo-1497366754035-f200968a6e72"),
  ],
  "ia-facil": [
    unsplashPhoto("photo-1498050108023-c5249f4df085"),
    unsplashPhoto("photo-1516321318423-f06f85e504b3"),
    unsplashPhoto("photo-1531482615713-2afd69097998"),
  ],
  "coche-electrico": [
    unsplashPhoto("photo-1593941707882-a5bba14938c7"),
    unsplashPhoto("photo-1620891549027-942fdc95d3f5"),
    unsplashPhoto("photo-1503376780353-7e6692767b70"),
  ],
};

function normalizeImageText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function stockPhotoForCoverPath(src: string) {
  const cleanSrc = src.split("?")[0];
  const match = /^\/api\/covers\/([^/]+)\/(.+)$/.exec(cleanSrc);
  if (!match) return null;

  const [, blogSlug, rawSlug] = match;
  const slug = decodeURIComponent(rawSlug);
  const haystack = normalizeImageText(`${blogSlug} ${slug.replace(/-/g, " ")}`);
  const rules = stockPhotoRules[blogSlug] ?? [];
  const matchedRule = rules.find((rule) =>
    rule.terms.some((term) => haystack.includes(normalizeImageText(term))),
  );
  const urls = matchedRule?.urls ?? fallbackStockPhotos[blogSlug];
  if (!urls?.length) return null;

  return urls[hashString(haystack) % urls.length];
}

// Local cover paths that should be rerouted through the Unsplash pool when we
// have article metadata. These endpoints have a chance of returning broken
// images in production (pruned blobs, SVG fallback blocked by next/image,
// stale slugs), so the pool is a safer first choice.
const LOCAL_COVER_PREFIXES = [
  "/api/covers/",
  "/api/generated-images/",
  "/generated-covers/",
];

function isLocalCoverPath(src: string) {
  return LOCAL_COVER_PREFIXES.some((prefix) => src.startsWith(prefix));
}

/**
 * Pull the subset of article fields `displayCoverPath` needs. Callers can hand
 * the full `Article` into this helper instead of spelling out the same five
 * fields at every call site.
 */
export function articleCoverMeta(article: {
  blog: string;
  slug: string;
  seoTitle: string;
  category: string;
  tags: string[];
}) {
  return {
    blog: article.blog,
    slug: article.slug,
    seoTitle: article.seoTitle,
    category: article.category,
    tags: article.tags,
  };
}

export function displayCoverPath(src: string, articleMeta?: {
  blog: string;
  slug: string;
  seoTitle: string;
  category: string;
  tags: string[];
}) {
  // Remote images (Unsplash and other whitelisted hosts) are trusted as-is.
  if (!isLocalCoverPath(src)) return src;

  // Prefer the curated Unsplash pool whenever we know what the article is
  // about — it always resolves to a real, displayable image and avoids the
  // SVG/blob round-trip entirely.
  if (articleMeta) return getPoolImage(articleMeta);

  // No metadata available — only the legacy /api/covers/{blog}/{slug} path
  // can be mapped heuristically. Everything else is left untouched so the
  // endpoint still gets a chance to serve its blob or SVG fallback.
  if (src.startsWith("/api/covers/") && !src.includes("?")) {
    const stockPhoto = stockPhotoForCoverPath(src);
    if (stockPhoto) return stockPhoto;
    return `${src}?v=4`;
  }
  return src;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashString(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function hasAny(article: Article, terms: string[]) {
  const haystack = [
    article.seoTitle,
    article.discoverTitle,
    article.category,
    ...article.tags,
  ]
    .join(" ")
    .toLowerCase();
  return terms.some((term) => haystack.includes(term));
}

function phoneVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="930" y="170" width="300" height="560" rx="56" fill="#ffffff" opacity="0.82"/>
      <rect x="965" y="220" width="230" height="405" rx="28" fill="${accent}" opacity="0.12"/>
      <circle cx="1080" cy="675" r="18" fill="${accent}" stroke="none"/>
      <path d="M1018 282h124M1018 342h88M1018 402h154" opacity="0.38"/>
      <circle cx="1170" cy="270" r="34" fill="${accent}" stroke="none" opacity="0.32"/>
    </g>`;
}

function laptopVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="830" y="210" width="520" height="320" rx="34" fill="#ffffff" opacity="0.82"/>
      <path d="M760 650h660l-70-120H830z" fill="#ffffff" opacity="0.82"/>
      <path d="M900 300h220M900 370h330M900 440h170" opacity="0.38"/>
      <circle cx="1260" cy="315" r="54" fill="${accent}" stroke="none" opacity="0.28"/>
      <path d="M1065 585h110" stroke="${accent}"/>
    </g>`;
}

function storageVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="850" y="260" width="500" height="310" rx="42" fill="#ffffff" opacity="0.82"/>
      <path d="M930 355h330M930 430h250" opacity="0.35"/>
      <circle cx="1240" cy="450" r="52" fill="${accent}" stroke="none" opacity="0.28"/>
      <path d="M920 610h350M920 668h220" stroke="${accent}" opacity="0.75"/>
    </g>`;
}

function aiVisual(accent: string, ink: string, hash: number) {
  const offset = hash % 80;
  return `
    <g fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
      <rect x="${820 + offset}" y="165" width="520" height="330" rx="46" fill="#ffffff" opacity="0.82"/>
      <rect x="${760 + offset / 2}" y="430" width="420" height="250" rx="42" fill="#ffffff" opacity="0.72"/>
      <path d="M910 260h250M910 326h320M850 520h190M850 586h260" opacity="0.34"/>
      <circle cx="${1230 + offset / 3}" cy="285" r="58" fill="${accent}" stroke="none" opacity="0.27"/>
      <path d="M1210 570c54-78 142-78 196 0M1198 642c72 56 168 56 240 0" stroke="${accent}" opacity="0.85"/>
    </g>`;
}

function carVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <path d="M780 515h520l72 92h92c44 0 80 36 80 80v40H680v-40c0-44 36-80 80-80h58l78-92z" fill="#ffffff" opacity="0.82"/>
      <path d="M940 515l72-105h248l110 105" opacity="0.6"/>
      <circle cx="890" cy="728" r="64" fill="#ffffff" opacity="0.9"/>
      <circle cx="1324" cy="728" r="64" fill="#ffffff" opacity="0.9"/>
      <path d="M1132 585h92l-62 98h118" stroke="${accent}"/>
      <circle cx="1415" cy="300" r="74" fill="${accent}" stroke="none" opacity="0.22"/>
    </g>`;
}

function chartVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="810" y="185" width="540" height="430" rx="46" fill="#ffffff" opacity="0.82"/>
      <path d="M900 525V405M1035 525V335M1170 525V445M1305 525V285" stroke="${accent}"/>
      <path d="M900 300h245M900 360h120M900 610h390" opacity="0.35"/>
      <circle cx="1335" cy="250" r="58" fill="${accent}" stroke="none" opacity="0.2"/>
    </g>`;
}

function audioVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="860" y="220" width="250" height="420" rx="54" fill="#ffffff" opacity="0.82"/>
      <rect x="1160" y="260" width="210" height="330" rx="46" fill="#ffffff" opacity="0.76"/>
      <circle cx="985" cy="360" r="74" fill="${accent}" stroke="none" opacity="0.22"/>
      <circle cx="985" cy="520" r="52" opacity="0.5"/>
      <path d="M1235 340c62 42 62 128 0 170M1295 298c112 86 112 210 0 296" stroke="${accent}" opacity="0.72"/>
    </g>`;
}

function routerVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="800" y="440" width="620" height="190" rx="48" fill="#ffffff" opacity="0.82"/>
      <path d="M900 440V295M1320 440V295" opacity="0.55"/>
      <circle cx="930" cy="535" r="16" fill="${accent}" stroke="none"/>
      <circle cx="1000" cy="535" r="16" fill="${accent}" stroke="none" opacity="0.5"/>
      <path d="M1010 300c55-52 145-52 200 0M950 240c88-86 232-86 320 0M890 180c120-122 320-122 440 0" stroke="${accent}" opacity="0.72"/>
    </g>`;
}

function tvVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="770" y="185" width="680" height="430" rx="44" fill="#ffffff" opacity="0.82"/>
      <path d="M1000 685h220M1110 615v70" opacity="0.62"/>
      <path d="M860 300h450M860 390h260M860 480h350" opacity="0.34"/>
      <circle cx="1350" cy="285" r="70" fill="${accent}" stroke="none" opacity="0.25"/>
      <rect x="920" y="545" width="330" height="24" rx="12" fill="${accent}" stroke="none" opacity="0.34"/>
    </g>`;
}

function batteryVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="790" y="280" width="580" height="280" rx="48" fill="#ffffff" opacity="0.82"/>
      <path d="M1370 365h72v110h-72" opacity="0.82"/>
      <path d="M880 420h300l-90 120h190" stroke="${accent}"/>
      <rect x="870" y="610" width="410" height="28" rx="14" fill="${accent}" stroke="none" opacity="0.28"/>
      <circle cx="1315" cy="255" r="70" fill="${accent}" stroke="none" opacity="0.2"/>
    </g>`;
}

function chargerVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="850" y="210" width="300" height="440" rx="54" fill="#ffffff" opacity="0.82"/>
      <path d="M955 310h90M955 378h140M1000 470l-54 92h94l-50 88" stroke="${accent}"/>
      <path d="M1150 505c180 0 300 72 300 180" opacity="0.5"/>
      <circle cx="1435" cy="690" r="60" fill="#ffffff" opacity="0.86"/>
      <circle cx="1320" cy="285" r="70" fill="${accent}" stroke="none" opacity="0.2"/>
    </g>`;
}

function mouseVisual(accent: string, ink: string) {
  return `
    <g fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <rect x="870" y="170" width="360" height="530" rx="170" fill="#ffffff" opacity="0.82"/>
      <path d="M1050 188v180" opacity="0.44"/>
      <path d="M1230 475c130 0 220 70 220 170" opacity="0.42"/>
      <circle cx="1050" cy="325" r="22" fill="${accent}" stroke="none"/>
      <circle cx="1320" cy="260" r="66" fill="${accent}" stroke="none" opacity="0.2"/>
    </g>`;
}

function visualFor(article: Article, blog: Blog, hash: number, accent: string, ink: string) {
  if (blog.slug === "coche-electrico") {
    if (hasAny(article, ["cargador", "carga", "garaje", "enchufe"])) {
      return chargerVisual(accent, ink);
    }
    if (hasAny(article, ["bateria", "degradacion", "kilometros", "autonomia"])) {
      return batteryVisual(accent, ink);
    }
    if (hasAny(article, ["coste", "precio", "ayuda", "km", "plan moves"])) {
      return chartVisual(accent, ink);
    }
    return carVisual(accent, ink);
  }

  if (blog.slug === "ia-facil") {
    return hash % 3 === 0 ? chartVisual(accent, ink) : aiVisual(accent, ink, hash);
  }

  if (hasAny(article, ["altavoz", "bluetooth", "jbl", "earbuds", "auriculares"])) {
    return audioVisual(accent, ink);
  }
  if (hasAny(article, ["wifi", "mesh", "router", "repetidor", "internet"])) {
    return routerVisual(accent, ink);
  }
  if (hasAny(article, ["tv", "televisor", "monitor", "4k", "pantalla"])) {
    return tvVisual(accent, ink);
  }
  if (hasAny(article, ["raton", "mouse", "ergonomico", "periferico"])) {
    return mouseVisual(accent, ink);
  }
  if (hasAny(article, ["ssd", "disco", "gb", "almacenamiento"])) return storageVisual(accent, ink);
  if (hasAny(article, ["portatil", "gaming", "steam deck", "rog ally", "consola"])) {
    return laptopVisual(accent, ink);
  }
  return phoneVisual(accent, ink);
}

export function renderArticleCover(article: Article, blog: Blog) {
  const palette = palettes[blog.slug] ?? palettes.chollostech;
  const hash = hashString(`${article.blog}:${article.slug}`);
  const tag = article.tags[0] ?? article.category;
  const visual = visualFor(article, blog, hash, palette.accent, palette.ink);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${coverWidth}" height="${coverHeight}" viewBox="0 0 ${coverWidth} ${coverHeight}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(article.seoTitle)}</title>
  <desc id="desc">Imagen editorial de ${escapeXml(blog.name)} para ${escapeXml(article.category)}.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bg}"/>
      <stop offset="100%" stop-color="${palette.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${coverWidth}" height="${coverHeight}" fill="url(#bg)"/>
  <circle cx="${230 + (hash % 160)}" cy="${150 + (hash % 90)}" r="${180 + (hash % 120)}" fill="url(#glow)"/>
  <circle cx="${1320 - (hash % 170)}" cy="${690 - (hash % 120)}" r="${240 + (hash % 90)}" fill="url(#glow)"/>
  <path d="M0 690 C260 570 470 750 735 620 S1170 520 1600 665 V900 H0 Z" fill="${palette.soft}" opacity="0.18"/>
  <g opacity="0.14">
    ${Array.from({ length: 8 })
      .map((_, index) => {
        const x = 110 + index * 190 + (hash % 37);
        return `<path d="M${x} 95v710" stroke="#ffffff" stroke-width="2"/>`;
      })
      .join("")}
    ${Array.from({ length: 5 })
      .map((_, index) => {
        const y = 115 + index * 155 + (hash % 41);
        return `<path d="M80 ${y}h1440" stroke="#ffffff" stroke-width="2"/>`;
      })
      .join("")}
  </g>
  <rect x="92" y="92" width="1416" height="716" rx="58" fill="${palette.panel}" opacity="0.88"/>
  <rect x="92" y="92" width="1416" height="716" rx="58" fill="url(#bg)" opacity="0.08"/>
  <path d="M92 590 C330 485 500 640 705 548 S1120 425 1508 548 V808 H92 Z" fill="${palette.accent}" opacity="0.16"/>
  <rect x="132" y="132" width="250" height="14" rx="7" fill="${palette.accent}"/>
  <text x="132" y="214" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="800" letter-spacing="5" fill="${palette.ink}" opacity="0.7">${escapeXml(blog.name.toUpperCase())}</text>
  <text x="132" y="286" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="800" fill="${palette.ink}">${escapeXml(article.category)}</text>
  <text x="132" y="352" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="${palette.accent}">${escapeXml(tag)}</text>
  <rect x="132" y="430" width="${350 + (hash % 170)}" height="24" rx="12" fill="${palette.ink}" opacity="0.16"/>
  <rect x="132" y="488" width="${270 + (hash % 210)}" height="24" rx="12" fill="${palette.ink}" opacity="0.12"/>
  <rect x="132" y="546" width="${430 + (hash % 130)}" height="24" rx="12" fill="${palette.ink}" opacity="0.1"/>
  ${visual}
</svg>`;
}
