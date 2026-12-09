import {
  amazonSearchUrl,
  isMonetizableUrl,
  withAmazonAssociateTag,
  withAwinDeepLink,
  xiaomiSearchUrl,
} from "./affiliate-links";
import type { AffiliateBlock, Article, ProductPick } from "./types";

type RawProductPick = Partial<ProductPick>;

const STORE_SEARCH_URLS: Record<string, (query: string) => string> = {
  amazon: (query) => amazonSearchUrl(query),
  // Xiaomi ES is joined via Awin (advertiser 23677). Direct mi.com searches
  // get wrapped through awin1.com so commissions are attributed.
  xiaomi: (query) => xiaomiSearchUrl(query),
  "mi.com": (query) => xiaomiSearchUrl(query),
  pccomponentes: (query) =>
    `https://www.pccomponentes.com/search/?query=${encodeURIComponent(query)}`,
  mediamarkt: (query) =>
    `https://www.mediamarkt.es/es/search.html?query=${encodeURIComponent(query)}`,
  decathlon: (query) =>
    `https://www.decathlon.es/es/search?Ntt=${encodeURIComponent(query)}`,
  aliexpress: (query) =>
    `https://es.aliexpress.com/wholesale?SearchText=${encodeURIComponent(query)}`,
};

const PRODUCT_IMAGES = {
  smartphone:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=520&q=82",
  iphone:
    "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=520&q=82",
  laptop:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=520&q=82",
  gamingLaptop:
    "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=520&q=82",
  monitor:
    "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=520&q=82",
  ssd:
    "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=520&q=82",
  headphones:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=520&q=82",
  mouse:
    "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=520&q=82",
  bicycle:
    "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=520&q=82",
  scooter:
    "https://images.unsplash.com/photo-1604689598793-b8bf1dc445a1?auto=format&fit=crop&w=520&q=82",
  electricCar:
    "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=520&q=82",
  charger:
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=520&q=82",
  genericTech:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=520&q=82",
};

const PRODUCT_IMAGE_VARIANTS = {
  bicycle: [
    "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=520&q=82",
    "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=520&q=82",
    "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=520&q=82",
  ],
  smartphone: [
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=520&q=82",
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=520&q=82",
    "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=520&q=82",
  ],
};

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function variant(key: keyof typeof PRODUCT_IMAGE_VARIANTS, index: number) {
  const options = PRODUCT_IMAGE_VARIANTS[key];
  return options[index % options.length];
}

function humanizeProductName(value: string) {
  const replaced = value
    .trim()
    .replace(/\belectrica\b/gi, "eléctrica")
    .replace(/\bmontana\b/gi, "montaña")
    .replace(/\bportatil\b/gi, "portátil")
    .replace(/\bmovil\b/gi, "móvil");
  return replaced.charAt(0).toUpperCase() + replaced.slice(1);
}

export function productImageFor(value: string, index = 0) {
  const text = normalizeText(value);
  if (/iphone/.test(text)) return PRODUCT_IMAGES.iphone;
  if (/movil|smartphone|telefono|xiaomi|poco|redmi|samsung|galaxy/.test(text)) {
    return variant("smartphone", index);
  }
  if (/legion|loq|gaming laptop|portatil gaming|rog ally|steam deck/.test(text)) {
    return PRODUCT_IMAGES.gamingLaptop;
  }
  if (/portatil|laptop|thinkpad|ideapad|macbook|mac mini/.test(text)) {
    return PRODUCT_IMAGES.laptop;
  }
  if (/monitor|pantalla/.test(text)) return PRODUCT_IMAGES.monitor;
  if (/ssd|disco duro|almacenamiento/.test(text)) return PRODUCT_IMAGES.ssd;
  if (/auricular|headphone|bluetooth|altavoz|jbl/.test(text)) return PRODUCT_IMAGES.headphones;
  if (/raton|mouse|ergonomic/.test(text)) return PRODUCT_IMAGES.mouse;
  if (/bicicleta|e-bike|ebike/.test(text)) return variant("bicycle", index);
  if (/patinete|scooter/.test(text)) return PRODUCT_IMAGES.scooter;
  if (/coche|tesla|electrico|wallbox/.test(text)) return PRODUCT_IMAGES.electricCar;
  if (/cargador|carga|usb/.test(text)) return PRODUCT_IMAGES.charger;
  return PRODUCT_IMAGES.genericTech;
}

function cleanProductImage(value?: string) {
  const image = `${value ?? ""}`.trim();
  if (!image) return undefined;
  if (!/^https?:\/\//i.test(image)) return undefined;
  if (/images\.unsplash\.com/i.test(image)) return undefined;
  if (/\/api\/(?:generated-images|covers)\//i.test(image)) return undefined;
  return image;
}

function firstText(article: Article) {
  return [
    article.seoTitle,
    article.discoverTitle,
    article.summary,
    article.category,
    article.tags.join(" "),
    article.content.slice(0, 4).join(" "),
  ].join(" ");
}

export function hasPurchaseIntent(article: Article) {
  if (article.productPicks?.length || article.affiliates?.length) return true;
  const text = normalizeText(firstText(article));
  return /comprar|compra|oferta|ofertas|precio|precios|barat|descuento|mejor|mejores|comparativa|comparar|modelo|modelos|portatil|movil|smartphone|ssd|monitor|bicicleta|patinete|cargador|xiaomi|poco|iphone|samsung|tablet|auricular|altavoz|fire tv|kindle|playstation|ram|wifi|router|teclado|raton|freidora|camara|smartwatch|reloj|silla/.test(
    text,
  );
}

function storeSearchUrl(store: string, query: string) {
  const normalized = normalizeText(store);
  const entry = Object.entries(STORE_SEARCH_URLS).find(([key]) => normalized.includes(key));
  return entry ? entry[1](query) : amazonSearchUrl(query);
}

function normalizePick(
  pick: RawProductPick,
  index: number,
  clickref?: string,
): ProductPick | undefined {
  const name = humanizeProductName(`${pick.name ?? ""}`);
  if (name.length < 3) return undefined;
  const store = `${pick.store ?? "Amazon Espana"}`.trim();
  const currentUrl = `${pick.url ?? ""}`.trim();
  const rawUrl =
    currentUrl && !/^https?:\/\/(?:www\.)?(amazon|pccomponentes|mediamarkt|decathlon|es\.aliexpress)\./i.test(currentUrl)
      ? currentUrl
      : currentUrl && !/\/$/.test(currentUrl)
        ? withAmazonAssociateTag(currentUrl)
        : storeSearchUrl(store, name);

  // Wrap in Awin tracking when the URL points at a joined advertiser (e.g.,
  // a hand-written Xiaomi mi.com link). `clickref` is passed through to the
  // Awin tracking link so revenue can be sliced per article in the dashboard.
  // No-op for URLs that don't match a joined merchant.
  const url = withAwinDeepLink(rawUrl, clickref);

  // Skip picks pointing at retailers we cannot monetize (rejected
  // applications, untried programmes). The renderer hides the whole purchase
  // block when nothing is left, which is what we want — no visual gap for
  // links that don't pay.
  if (!isMonetizableUrl(url)) return undefined;

  return {
    name,
    bestFor:
      `${pick.bestFor ?? ""}`.trim() ||
      (index === 0 ? "comparar precio y disponibilidad" : "ver alternativa cercana"),
    price: `${pick.price ?? ""}`.trim() || "Consultar precio",
    store,
    pros: Array.isArray(pick.pros) && pick.pros.length ? pick.pros.slice(0, 3) : ["Buena opcion para comparar"],
    cons: Array.isArray(pick.cons) && pick.cons.length ? pick.cons.slice(0, 3) : ["Revisar precio final y garantia"],
    url,
    image: cleanProductImage(pick.image),
  };
}

export function normalizeProductPicks(picks?: RawProductPick[], clickref?: string) {
  if (!Array.isArray(picks)) return [];
  const seen = new Set<string>();
  return picks
    .map((pick, index) => normalizePick(pick, index, clickref))
    .filter((pick): pick is ProductPick => Boolean(pick))
    .filter((pick) => {
      const key = normalizeText(pick.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 6);
}

function affiliateToPick(item: AffiliateBlock, clickref?: string): ProductPick | undefined {
  // First wrap through Amazon tag, then through Awin; only one of them will
  // actually mutate the URL based on the host.
  const url = withAwinDeepLink(withAmazonAssociateTag(item.url), clickref);
  if (!isMonetizableUrl(url)) return undefined;
  return {
    name: humanizeProductName(item.label.replace(/^Buscar\s+/i, "").trim() || item.label),
    bestFor: item.note || "comparar antes de comprar",
    price: "Consultar precio",
    store: item.store,
    pros: ["Enlace directo para revisar precio actual"],
    cons: ["El precio puede cambiar sin aviso"],
    url,
    image: undefined,
  };
}

function extractNamedProducts(article: Article) {
  const text = firstText(article);
  const patterns = [
    /\bPOCO\s+[A-Z0-9][A-Z0-9\s+.-]{1,20}/g,
    /\bRedmi\s+Note\s+[A-Z0-9+\s.-]{1,22}/g,
    /\biPhone\s+[0-9A-Za-z\s+.-]{1,18}/g,
    /\bSamsung\s+Galaxy\s+[A-Z0-9\s+.-]{1,22}/g,
    /\bRTX\s*\d{4}\b/g,
    /\bSteam\s+Deck\s+OLED\b/gi,
    /\bASUS\s+ROG\s+Ally\s+X\b/gi,
    /\bTesla\s+Model\s+[A-Z0-9\s.-]{1,18}/g,
    /\bXiaomi\s+[A-Z0-9][A-Z0-9\s+.-]{1,24}/g,
    /\bEleglide\s+[A-Z0-9][A-Z0-9\s+.-]{1,22}/g,
    /\bENGWE\s+[A-Z0-9][A-Z0-9\s+.-]{1,22}/g,
    /\bNilox\s+[A-Z0-9][A-Z0-9\s+.-]{1,22}/g,
    /\bLegend\s+[A-Z0-9][A-Z0-9\s+.-]{1,22}/g,
  ];
  const matches = patterns.flatMap((pattern) => text.match(pattern) ?? []);
  return [...new Set(matches.map((item) => item.replace(/\s+/g, " ").trim()))].slice(0, 5);
}

function derivedSearches(article: Article) {
  const text = normalizeText(firstText(article));
  const named = extractNamedProducts(article);
  if (named.length) return named;

  if (/bicicleta|e-bike|ebike/.test(text)) {
    return [
      "bicicleta electrica urbana",
      "bicicleta electrica plegable",
      "bicicleta electrica montana",
    ];
  }
  if (/patinete/.test(text)) {
    return ["patinete electrico homologado", "patinete electrico urbano", "casco patinete electrico"];
  }
  if (/ssd/.test(text)) {
    return ["SSD externo 1TB", "SSD externo Samsung T7", "SSD externo Sandisk"];
  }
  if (/portatil|laptop/.test(text)) {
    return ["portatil gaming barato", "portatil para teletrabajo", "portatil con 16GB RAM"];
  }
  if (/monitor/.test(text)) {
    return ["monitor 4K teletrabajo", "monitor 27 pulgadas", "monitor USB-C"];
  }
  if (/xiaomi|poco|movil|smartphone|iphone|samsung/.test(text)) {
    return [article.seoTitle.replace(/:.*$/, ""), "movil Xiaomi calidad precio", "smartphone menos de 300 euros"];
  }
  if (/cargador/.test(text)) {
    return ["cargador coche electrico", "cargador portatil coche electrico", "wallbox coche electrico"];
  }
  return [article.seoTitle.replace(/:.*$/, "")];
}

// A product query mentions Xiaomi's own brand family when it contains
// "xiaomi", "poco" or "redmi". For those, mi.com (via Awin) is a better
// first-pick than a generic Amazon search.
function isXiaomiFamilyQuery(query: string) {
  return /\b(xiaomi|poco|redmi)\b/i.test(query);
}

export function buildBuyingOptions(article: Article): ProductPick[] {
  const clickref = `${article.blog}-${article.slug}`.slice(0, 80);
  const existing = normalizeProductPicks(article.productPicks, clickref);
  if (existing.length) return existing;

  const affiliatePicks = (article.affiliates ?? [])
    .map((item) => affiliateToPick(item, clickref))
    .filter((pick): pick is ProductPick => Boolean(pick));
  if (affiliatePicks.length) return affiliatePicks.slice(0, 4);

  if (!hasPurchaseIntent(article)) return [];

  return derivedSearches(article)
    .slice(0, 4)
    .map((query, index) => {
      const xiaomiFirst = index === 0 && isXiaomiFamilyQuery(query);
      const store = xiaomiFirst ? "Xiaomi Espana" : "Amazon Espana";
      const url = xiaomiFirst
        ? xiaomiSearchUrl(query, clickref)
        : amazonSearchUrl(query);
      const pros = xiaomiFirst
        ? ["Precio oficial Xiaomi con garantia del fabricante"]
        : ["Permite comparar disponibilidad y vendedores"];
      const cons = xiaomiFirst
        ? ["Stock y descuentos pueden variar segun campana"]
        : ["Revisar garantia, envio y vendedor antes de comprar"];
      return {
        name: humanizeProductName(query),
        bestFor:
          index === 0
            ? xiaomiFirst
              ? "tienda oficial para verificar precio y stock"
              : "punto de partida para revisar precio actual"
            : "alternativa para comparar antes de decidir",
        price: "Consultar precio",
        store,
        pros,
        cons,
        url,
        image: undefined,
      };
    });
}
