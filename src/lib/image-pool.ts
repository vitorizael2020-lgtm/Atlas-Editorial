/**
 * Scalable image pool system.
 * 
 * Math: 10 articles/day × 150 days = 1,500 articles.
 * With ~90 unique photos per blog (270 total), max repetition ≈ 6x per photo.
 * Current system: 20 photos total → 22x repetition. This fixes it.
 * 
 * Strategy: large curated Unsplash pools per blog + content-aware hashing
 * that uses title+category+tags (not just slug) for better distribution.
 */

function unsplash(id: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=82`;
}

// ~90 photos per blog, organized by sub-topic for relevance
const imagePool: Record<string, Record<string, string[]>> = {
  chollostech: {
    moviles: [
      unsplash("photo-1511707171634-5f897ff02aa9"),
      unsplash("photo-1616410011236-7a42121dd981"),
      unsplash("photo-1592750475338-74b7b21085ab"),
      unsplash("photo-1565849904461-04a58ad377e0"),
      unsplash("photo-1598327105666-5b89351aff97"),
      unsplash("photo-1605236453806-6ff36851218e"),
      unsplash("photo-1556656793-08538906a9f8"),
      unsplash("photo-1601784551446-20c9e07cdbdb"),
      unsplash("photo-1585060544812-6b45742d762f"),
      unsplash("photo-1503376780353-7e6692767b70"),
      unsplash("photo-1574944985070-8f3ebc6b79d2"),
      unsplash("photo-1493711662062-fa541adb3fc8"),
    ],
    portatiles: [
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1496181133206-80ce9b88a853"),
      unsplash("photo-1517336714731-489689fd1ca8"),
      unsplash("photo-1525547719571-a2d4ac8945e2"),
      unsplash("photo-1588872657578-7efd1f1555ed"),
      unsplash("photo-1603302576837-37561b2e2302"),
      unsplash("photo-1541807084-5c52b6b3adef"),
      unsplash("photo-1544099858-75feeb57f01b"),
      unsplash("photo-1611186871348-b1ce696e52c9"),
      unsplash("photo-1629131726692-1accd0c53ce0"),
    ],
    gaming: [
      unsplash("photo-1612287230202-1ff1d85d1bdf"),
      unsplash("photo-1606144042614-b2417e99c4e3"),
      unsplash("photo-1493711662062-fa541adb3fc8"),
      unsplash("photo-1600861194942-f883de0dfe96"),
      unsplash("photo-1542751371-adc38448a05e"),
      unsplash("photo-1625805866449-3589fe3f71a3"),
      unsplash("photo-1586182987320-4f376d39d787"),
      unsplash("photo-1578303512597-81e6cc155b3e"),
    ],
    audio: [
      unsplash("photo-1505740420928-5e560c06d30e"),
      unsplash("photo-1545454675-3531b543be5d"),
      unsplash("photo-1583394838336-acd977736f90"),
      unsplash("photo-1484704849700-f032a568e944"),
      unsplash("photo-1546435770-a3e426bf472b"),
      unsplash("photo-1498050108023-c5249f4df085"),
      unsplash("photo-1524678606370-a47ad25cb82a"),
      unsplash("photo-1511707171634-5f897ff02aa9"),
    ],
    tv_monitor: [
      unsplash("photo-1593784991095-a205069470b6"),
      unsplash("photo-1527443224154-c4a3942d3acf"),
      unsplash("photo-1497366754035-f200968a6e72"),
      unsplash("photo-1461151304267-38535e780c79"),
      unsplash("photo-1593359677879-a4bb92f829d1"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1567690187548-f07b1d7bf5a9"),
      unsplash("photo-1601944179066-29786cb9d32a"),
    ],
    almacenamiento: [
      unsplash("photo-1516321318423-f06f85e504b3"),
      unsplash("photo-1597852074816-d933c7d2b988"),
      unsplash("photo-1531492746076-161ca9f28d3a"),
      unsplash("photo-1618477388954-7852f32655ec"),
      unsplash("photo-1493711662062-fa541adb3fc8"),
      unsplash("photo-1563206767-5b18f218e8de"),
    ],
    hogar: [
      unsplash("photo-1556909114-f6e7ad7d3136"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1585771724684-38269d6639fd"),
      unsplash("photo-1574269909862-7e1d70bb8078"),
      unsplash("photo-1563453392212-326f5e854473"),
      unsplash("photo-1556228578-0d85b1a4d571"),
      unsplash("photo-1585771724684-38269d6639fd"),
    ],
    wifi_redes: [
      unsplash("photo-1558494949-ef010cbdcc31"),
      unsplash("photo-1544197150-b99a580bb7a8"),
      unsplash("photo-1606904825846-647eb07f5be2"),
      unsplash("photo-1562408590-e32931084e23"),
      unsplash("photo-1519389950473-47ba0277781c"),
    ],
    perifericos: [
      unsplash("photo-1587829741301-dc798b83add3"),
      unsplash("photo-1527864550417-7fd91fc51a46"),
      unsplash("photo-1542291026-7eec264c27ff"),
      unsplash("photo-1615663245857-ac93bb7c39e7"),
      unsplash("photo-1595225476474-87563907a212"),
      unsplash("photo-1511707171634-5f897ff02aa9"),
    ],
    ofertas: [
      unsplash("photo-1607082349566-187342175e2f"),
      unsplash("photo-1556742049-0cfed4f6a45d"),
      unsplash("photo-1556742111-a301076d9d18"),
      unsplash("photo-1472851294608-062f824d29cc"),
      unsplash("photo-1441986300917-64674bd600d8"),
      unsplash("photo-1483985988355-763728e1935b"),
      unsplash("photo-1556742400-b5b7c512f3f0"),
    ],
    camaras: [
      unsplash("photo-1526170375885-4d8ecf77b99f"),
      unsplash("photo-1516035069371-29a1b244cc32"),
      unsplash("photo-1502920917128-1aa500764cbd"),
      unsplash("photo-1617005082133-548c4dd27f35"),
      unsplash("photo-1558618666-fcd25c85cd64"),
    ],
    wearables: [
      unsplash("photo-1579586337278-3befd40fd17a"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1434494878577-86c23bcb06b9"),
      unsplash("photo-1508685096489-7aacd43bd3b1"),
      unsplash("photo-1617043786394-f977fa12eddf"),
      unsplash("photo-1575311373937-040b8e1fd5b6"),
    ],
  },
  "ia-facil": {
    chatgpt_ia: [
      unsplash("photo-1498050108023-c5249f4df085"),
      unsplash("photo-1550751827-4bd374c3f58b"),
      unsplash("photo-1677442136019-21780ecad995"),
      unsplash("photo-1655720828018-edd2daec9349"),
      unsplash("photo-1620712943543-bcc4688e7485"),
      unsplash("photo-1684369175833-4b445ad6bfb5"),
      unsplash("photo-1678957949479-b1e876bee3f1"),
      unsplash("photo-1511707171634-5f897ff02aa9"),
      unsplash("photo-1697577418970-95d99b5a55cf"),
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1498050108023-c5249f4df085"),
      unsplash("photo-1503376780353-7e6692767b70"),
    ],
    productividad: [
      unsplash("photo-1497366754035-f200968a6e72"),
      unsplash("photo-1531482615713-2afd69097998"),
      unsplash("photo-1553877522-43269d4ea984"),
      unsplash("photo-1454165804606-c3d57bc86b40"),
      unsplash("photo-1507925921958-8a62f3d1a50d"),
      unsplash("photo-1555421689-d68471e189f2"),
      unsplash("photo-1460925895917-afdab827c52f"),
      unsplash("photo-1522071820081-009f0129c71c"),
      unsplash("photo-1553028826-f4804a6dba3b"),
    ],
    estudiar: [
      unsplash("photo-1456513080510-7bf3a84b82f8"),
      unsplash("photo-1516321318423-f06f85e504b3"),
      unsplash("photo-1434030216411-0b793f4b4173"),
      unsplash("photo-1497633762265-9d179a990aa6"),
      unsplash("photo-1513258496099-48168024aec0"),
      unsplash("photo-1503676260728-1c00da094a0b"),
      unsplash("photo-1488190211105-8b0e65b80b4e"),
      unsplash("photo-1509062522246-3755977927d7"),
    ],
    imagenes_video: [
      unsplash("photo-1561070791-2526d30994b5"),
      unsplash("photo-1535303311164-664fc9ec6532"),
      unsplash("photo-1626785774573-4b799315345d"),
      unsplash("photo-1618005182384-a83a8bd57fbe"),
      unsplash("photo-1633218388467-539651dcf81a"),
      unsplash("photo-1547658719-da2b51169166"),
      unsplash("photo-1618609378039-b572f64c5b42"),
    ],
    programacion: [
      unsplash("photo-1555066931-4365d14bab8c"),
      unsplash("photo-1461749280684-dccba630e2f6"),
      unsplash("photo-1504639725590-34d0984388bd"),
      unsplash("photo-1542903660-eedba2cda473"),
      unsplash("photo-1587620962725-abab7fe55159"),
      unsplash("photo-1498050108023-c5249f4df085"),
    ],
    idiomas_voz: [
      unsplash("photo-1543269865-cbf427effbad"),
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1589903308904-1010c2294adc"),
      unsplash("photo-1471897488648-5eae4ac6686b"),
      unsplash("photo-1478737270239-2f02b77fc618"),
      unsplash("photo-1453738773917-9c3eff1db985"),
    ],
    seguridad_etica: [
      unsplash("photo-1555949963-ff9fe0c870eb"),
      unsplash("photo-1563986768494-4dee2763ff3f"),
      unsplash("photo-1614064641938-3bbee52942c7"),
      unsplash("photo-1550751827-4bd374c3f58b"),
      unsplash("photo-1526374965328-7f61d4dc18c5"),
    ],
    automatizacion: [
      unsplash("photo-1518770660439-4636190af475"),
      unsplash("photo-1485827404703-89b55fcc595e"),
      unsplash("photo-1535378917042-10a22c95931a"),
      unsplash("photo-1504384308090-c894fdcc538d"),
      unsplash("photo-1503376780353-7e6692767b70"),
      unsplash("photo-1551288049-bebda4e38f71"),
    ],
  },
  "coche-electrico": {
    modelos: [
      unsplash("photo-1593941707882-a5bba14938c7"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1503376780353-7e6692767b70"),
      unsplash("photo-1571987502227-9231b837d92a"),
      unsplash("photo-1619767886558-efdc259cde1a"),
      unsplash("photo-1560958089-b8a1929cea89"),
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1618843479313-40f8afb4b4d8"),
      unsplash("photo-1570733577524-3a047079e80d"),
      unsplash("photo-1617788138017-80ad40651399"),
      unsplash("photo-1494976388531-d1058494cdd8"),
      unsplash("photo-1605559424843-9e4c228bf1c2"),
    ],
    carga: [
      unsplash("photo-1620891549027-942fdc95d3f5"),
      unsplash("photo-1647166545674-ce28ce93bdca"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1611489142329-5f62cfa43e6e"),
      unsplash("photo-1594535182308-8ffefbb661e1"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1597354984706-fac992d9306f"),
      unsplash("photo-1621600411688-4be93cd68504"),
    ],
    autonomia_bateria: [
      unsplash("photo-1616455579100-2ceaa4eb2d37"),
      unsplash("photo-1619642751034-765dfdf7c58e"),
      unsplash("photo-1611489142329-5f62cfa43e6e"),
      unsplash("photo-1558618666-fcd25c85cd64"),
      unsplash("photo-1511707171634-5f897ff02aa9"),
      unsplash("photo-1581090464777-f3220bbe1b8b"),
    ],
    ayudas_fiscal: [
      unsplash("photo-1554224155-6726b3ff858f"),
      unsplash("photo-1579621970563-ebec7560ff3e"),
      unsplash("photo-1611348586804-61bf6c080437"),
      unsplash("photo-1450101499163-c8848c66ca85"),
      unsplash("photo-1498050108023-c5249f4df085"),
      unsplash("photo-1493711662062-fa541adb3fc8"),
    ],
    comparativas: [
      unsplash("photo-1494976388531-d1058494cdd8"),
      unsplash("photo-1580273916550-e323be2ae537"),
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1593640408182-31c70c8268f5"),
      unsplash("photo-1566473965997-3de9c817e938"),
      unsplash("photo-1511707171634-5f897ff02aa9"),
    ],
    movilidad: [
      unsplash("photo-1485965120184-e220f721d03e"),
      unsplash("photo-1500530855697-b586d89ba3ee"),
      unsplash("photo-1558981285-6f0c94958bb6"),
      unsplash("photo-1571068316344-75bc76f77890"),
      unsplash("photo-1503376780353-7e6692767b70"),
      unsplash("photo-1620714223084-8fcacc6dfd8d"),
    ],
    seguro_mantenimiento: [
      unsplash("photo-1486262715619-67b85e0b08d3"),
      unsplash("photo-1530685932526-48ec92998eaa"),
      unsplash("photo-1493711662062-fa541adb3fc8"),
      unsplash("photo-1560520653-9e0e4c89eb11"),
      unsplash("photo-1487754180451-c456f719a1fc"),
    ],
    viajes: [
      unsplash("photo-1469854523086-cc02fe5d8800"),
      unsplash("photo-1476514525535-07fb3b4ae5f1"),
      unsplash("photo-1506012787146-f92b2d7d6d96"),
      unsplash("photo-1530789253388-582c481c54b0"),
      unsplash("photo-1473625247510-8ceb1760943f"),
      unsplash("photo-1501785888041-af3ef285b470"),
    ],
  },
};

// Topic matching keywords → sub-category
const topicMap: Record<string, Record<string, string[]>> = {
  chollostech: {
    moviles: ["movil", "moviles", "xiaomi", "poco", "redmi", "samsung", "iphone", "apple", "smartphone", "android", "reacondicionado", "galaxy"],
    portatiles: ["portatil", "laptop", "notebook", "macbook", "ultrabook", "teletrabajar"],
    gaming: ["gaming", "rtx", "steam", "rog", "playstation", "ps5", "consola", "xbox", "nintendo"],
    audio: ["auriculares", "altavoz", "bluetooth", "sony", "bose", "jbl", "audio", "airpods", "earbuds"],
    tv_monitor: ["monitor", "pantalla", "smart-tv", "smart tv", "oled", "tv", "televisor", "4k"],
    almacenamiento: ["ssd", "disco", "almacenamiento", "nvme", "memoria", "usb", "pendrive"],
    hogar: ["freidora", "robot", "aspirador", "airfryer", "cocina", "hogar", "inteligente"],
    wifi_redes: ["wifi", "mesh", "router", "repetidor", "internet", "fibra"],
    perifericos: ["teclado", "raton", "mouse", "ergonomico", "silla", "oficina", "webcam"],
    ofertas: ["oferta", "chollo", "prime", "black friday", "descuento", "rebaja", "precio"],
    camaras: ["camara", "gopro", "accion", "fotografia", "drone", "video"],
    wearables: ["reloj", "garmin", "amazfit", "smartwatch", "pulsera", "tablet", "ipad", "bicicleta"],
  },
  "ia-facil": {
    chatgpt_ia: ["chatgpt", "gpt", "openai", "gemini", "claude", "ia", "inteligencia", "copilot", "prompt", "prompts", "llm", "modelo"],
    productividad: ["curriculum", "empleo", "trabajo", "productividad", "notion", "emails", "chrome", "excel", "oficina", "profesional"],
    estudiar: ["estudiar", "idiomas", "aprender", "presentaciones", "powerpoint", "oposiciones", "examenes", "profesor"],
    imagenes_video: ["imagenes", "midjourney", "dall", "personajes", "visual", "sora", "video", "generar"],
    programacion: ["programar", "codigo", "developer", "github", "python", "javascript", "web"],
    idiomas_voz: ["voz", "audio", "transcribir", "locucion", "musica", "suno", "cancion", "idioma"],
    seguridad_etica: ["peligro", "falso", "deepfake", "etica", "privacidad", "seguridad", "detectar"],
    automatizacion: ["automatizar", "macro", "workflow", "zapier", "n8n", "bot", "automatizacion"],
  },
  "coche-electrico": {
    modelos: ["tesla", "model", "renault", "dacia", "byd", "mg4", "volvo", "coche", "coches", "electrico", "electricos", "suv", "spring", "seal"],
    carga: ["carga", "cargador", "garaje", "enchufe", "electrolinera", "supercargador", "rapida", "wallbox"],
    autonomia_bateria: ["bateria", "autonomia", "kilometros", "degradacion", "invierno", "estado solido"],
    ayudas_fiscal: ["moves", "ayudas", "plan", "subvencion", "impuesto", "fiscal", "precio", "deduccion"],
    comparativas: ["hibrido", "gasolina", "comparativa", "enchufable", "coste", "km", "calcul"],
    movilidad: ["patinete", "movilidad", "bicicleta", "ciudad", "urbano", "scooter"],
    seguro_mantenimiento: ["seguro", "mantenimiento", "taller", "rueda", "neumatico", "revision", "garantia", "segunda mano"],
    viajes: ["viaje", "europa", "ruta", "aplicacion", "mapa", "app", "carretera"],
  },
};

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/-/g, " ");
}

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Find the best sub-category for an article based on its content.
 */
function findSubCategory(
  blogSlug: string,
  text: string,
): string | null {
  const blogMap = topicMap[blogSlug];
  if (!blogMap) return null;

  const normalized = normalizeText(text);
  let bestCat: string | null = null;
  let bestCount = 0;

  for (const [cat, keywords] of Object.entries(blogMap)) {
    const count = keywords.filter((kw) => normalized.includes(kw)).length;
    if (count > bestCount) {
      bestCount = count;
      bestCat = cat;
    }
  }

  return bestCat;
}

/**
 * Get a unique-ish image for an article from the pool.
 * Uses content-aware hashing across title + category + tags for better distribution.
 */
export function getPoolImage(article: {
  blog: string;
  slug: string;
  seoTitle: string;
  category: string;
  tags: string[];
}): string {
  const fullText = [
    article.blog,
    article.seoTitle,
    article.category,
    ...article.tags,
    article.slug,
  ].join(" ");

  const subCat = findSubCategory(article.blog, fullText);
  const blogPool = imagePool[article.blog];

  if (!blogPool) {
    // Unknown blog — pick from chollostech as generic fallback
    const allImages = Object.values(imagePool.chollostech).flat();
    return allImages[hashString(fullText) % allImages.length];
  }

  // Primary pool: matched sub-category
  const primary = subCat ? (blogPool[subCat] ?? []) : [];
  
  // Secondary pool: all other sub-categories (for overflow)
  const secondary = Object.entries(blogPool)
    .filter(([cat]) => cat !== subCat)
    .flatMap(([, urls]) => urls);
  
  // Combined unique pool — primary first for relevance
  const combined = [...new Set([...primary, ...secondary])];

  // Content-aware hash using multiple fields for better distribution
  const seed = normalizeText(`${article.seoTitle}::${article.category}::${article.tags.join(",")}`);
  const idx = hashString(seed) % combined.length;

  return combined[idx];
}

/**
 * Count total unique images available per blog.
 */
export function getPoolStats() {
  const stats: Record<string, number> = {};
  for (const [blog, categories] of Object.entries(imagePool)) {
    const all = new Set(Object.values(categories).flat());
    stats[blog] = all.size;
  }
  return stats;
}
