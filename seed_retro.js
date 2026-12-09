// dotenv removed

import { getAllArticles, saveAllArticles } from "./src/lib/article-store.js";
import { writeArticleFromSignal, expandArticleContent } from "./src/lib/ai-writer.js";
import { deterministicReview, applyReview } from "./src/lib/ai-reviewer.js";
import crypto from "crypto";

const topics = [
  // Chollostech (20)
  { b: "chollostech", t: "Los mejores portatiles gaming baratos de 2026: comparativa y ofertas", pub: "Xataka" },
  { b: "chollostech", t: "Xiaomi 14 vs Samsung S24: que gama media-alta comprar este mes", pub: "El Androide Libre" },
  { b: "chollostech", t: "Auriculares con cancelacion de ruido: Sony WH-1000XM5 vs Bose", pub: "Xataka" },
  { b: "chollostech", t: "Smart TV OLED en oferta: modelos LG y Samsung por debajo de 1000 euros", pub: "ComputerHoy" },
  { b: "chollostech", t: "Mejores tablets para estudiantes: iPad Air o Samsung Galaxy Tab", pub: "Genbeta" },
  { b: "chollostech", t: "Consolas portatiles: Steam Deck OLED vs ASUS ROG Ally X", pub: "3DJuegos" },
  { b: "chollostech", t: "Robot aspirador calidad precio: Cecotec vs Roborock vs Xiaomi", pub: "Xataka Home" },
  { b: "chollostech", t: "Relojes inteligentes con mejor bateria: Garmin vs Amazfit", pub: "Xataka Movil" },
  { b: "chollostech", t: "Freidoras de aire (Airfryer): mejores modelos para familias en Espana", pub: "Directo al Paladar" },
  { b: "chollostech", t: "Comprar un iPhone reacondicionado: ventajas, riesgos y tiendas seguras", pub: "Applesfera" },
  { b: "chollostech", t: "Ofertas Prime de Amazon: chollos tecnologicos que no debes perder", pub: "Xataka" },
  { b: "chollostech", t: "Discos duros externos SSD: Sandisk vs Samsung T7", pub: "HardZone" },
  { b: "chollostech", t: "Monitores 4K baratos para teletrabajar en 2026", pub: "Xataka" },
  { b: "chollostech", t: "Sillas ergonomicas de oficina: modelos recomendados para evitar dolor", pub: "Xataka" },
  { b: "chollostech", t: "Altavoces Bluetooth portatiles potentes: JBL vs Ultimate Ears", pub: "Xataka" },
  { b: "chollostech", t: "Repetidores WiFi Mesh: solucion definitiva para el internet en casa", pub: "RedesZone" },
  { b: "chollostech", t: "Mejores camaras de accion baratas alternativas a GoPro", pub: "Photolari" },
  { b: "chollostech", t: "Bicicletas electricas baratas para ir al trabajo en ciudad", pub: "Hibridos y Electricos" },
  { b: "chollostech", t: "Ratones ergonomicos y verticales: adios al tunel carpiano", pub: "Xataka" },
  { b: "chollostech", t: "Teclados mecanicos baratos y silenciosos para programar", pub: "Xataka" },

  // IA-Facil (20)
  { b: "ia-facil", t: "Guia practica: Como usar ChatGPT para redactar emails profesionales", pub: "Genbeta" },
  { b: "ia-facil", t: "Midjourney v6 vs DALL-E 3: cual genera mejores imagenes realistas", pub: "Xataka" },
  { b: "ia-facil", t: "Como crear presentaciones en PowerPoint con Inteligencia Artificial", pub: "Genbeta" },
  { b: "ia-facil", t: "Mejores extensiones de Chrome con IA para resumir textos", pub: "Xataka" },
  { b: "ia-facil", t: "Sora de OpenAI: la revolucion de la generacion de video", pub: "Xataka" },
  { b: "ia-facil", t: "Como usar Copilot de Microsoft gratis en Windows y Word", pub: "Xataka Windows" },
  { b: "ia-facil", t: "Claude 3 vs GPT-4o: comparativa de modelos de lenguaje", pub: "Genbeta" },
  { b: "ia-facil", t: "Herramientas de IA para transcribir audio a texto gratis", pub: "Xataka" },
  { b: "ia-facil", t: "Como ganar dinero usando herramientas de Inteligencia Artificial", pub: "Emprendedores" },
  { b: "ia-facil", t: "Crear imagenes consistentes de personajes con IA", pub: "Genbeta" },
  { b: "ia-facil", t: "Como automatizar Excel con macros creadas por IA", pub: "Xataka" },
  { b: "ia-facil", t: "Las mejores IA para programar y escribir codigo en 2026", pub: "Genbeta" },
  { b: "ia-facil", t: "Aprender idiomas con IA: las mejores apps y trucos", pub: "Xataka Movil" },
  { b: "ia-facil", t: "Generadores de voz con IA: crear locuciones realistas", pub: "Genbeta" },
  { b: "ia-facil", t: "Guia de Prompts para ChatGPT: formula para resultados perfectos", pub: "Xataka" },
  { b: "ia-facil", t: "Como crear un curriculum vitae perfecto usando IA", pub: "Genbeta" },
  { b: "ia-facil", t: "Notion AI: como organizar tu vida y trabajo con inteligencia artificial", pub: "Genbeta" },
  { b: "ia-facil", t: "Peligros de la IA: como detectar imagenes y textos falsos", pub: "Xataka" },
  { b: "ia-facil", t: "IA para profesores: herramientas para crear examenes y corregir", pub: "Educacion 3.0" },
  { b: "ia-facil", t: "Como hacer canciones con Inteligencia Artificial (Suno AI)", pub: "Xataka" },

  // Coche-electrico (20)
  { b: "coche-electrico", t: "Tesla Model 3 Highland: analisis tras 3 meses de uso", pub: "ForoCochesElectricos" },
  { b: "coche-electrico", t: "Coches electricos chinos en Espana: BYD Seal vs MG4", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Plan MOVES III en 2026: ayudas para comprar coche electrico", pub: "Hibridos y Electricos" },
  { b: "coche-electrico", t: "Instalar cargador de coche electrico en garaje comunitario: normativa", pub: "ForoCochesElectricos" },
  { b: "coche-electrico", t: "Precio real de cargar un coche electrico en casa vs electrolinera", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Autonomia real de los coches electricos en invierno: la verdad", pub: "Xataka" },
  { b: "coche-electrico", t: "Mantenimiento de un coche electrico vs coche de gasolina", pub: "Autopista" },
  { b: "coche-electrico", t: "Mejores SUV electricos para viajar en familia en 2026", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Degradacion de bateria en Tesla: cuantos kilometros dura", pub: "ForoCochesElectricos" },
  { b: "coche-electrico", t: "Coches electricos baratos de segunda mano: que revisar antes de comprar", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Red de Supercargadores Tesla en Espana: mapa y precios", pub: "Hibridos y Electricos" },
  { b: "coche-electrico", t: "Volvo EX30: el SUV electrico premium a precio de generalista", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Patinetes electricos en 2026: nueva normativa y mejores modelos", pub: "Xataka Movil" },
  { b: "coche-electrico", t: "Hibrido enchufable o 100% electrico: que compensa mas", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Baterias de estado solido: el futuro de los coches electricos", pub: "Xataka" },
  { b: "coche-electrico", t: "Cargar coche electrico gratis en Espana: supermercados y hoteles", pub: "ForoCochesElectricos" },
  { b: "coche-electrico", t: "Impuestos de un coche electrico: ventajas fiscales en ciudades", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Viajar por Europa en coche electrico: aplicaciones imprescindibles", pub: "Hibridos y Electricos" },
  { b: "coche-electrico", t: "Seguro para coche electrico: por que son diferentes y precios", pub: "Motorpasión" },
  { b: "coche-electrico", t: "Renault 5 electrico: precios, versiones y lanzamiento en Espana", pub: "ForoCochesElectricos" }
];

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function run() {
  console.log("Starting retroactive article generation...");
  const articles = await getAllArticles();
  const existingTitles = new Set(articles.map(a => a.seoTitle.toLowerCase()));
  
  const startDate = new Date('2026-03-01T00:00:00Z');
  const endDate = new Date('2026-05-01T00:00:00Z');

  let count = 0;
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    if (existingTitles.has(t.t.toLowerCase())) {
      console.log(`Skipping existing topic: ${t.t}`);
      continue;
    }
    
    console.log(`[${i+1}/${topics.length}] Generating: ${t.t}`);
    
    const signal = {
      id: crypto.randomUUID(),
      title: t.t,
      url: `https://www.${t.pub.toLowerCase().replace(/ /g, '')}.com/article`,
      publisher: t.pub,
      blog: t.b,
      publishedAt: new Date().toISOString(),
      crawledAt: new Date().toISOString(),
    };

    try {
      let article = await writeArticleFromSignal(signal, "retro-script");
      
      // Auto-expand if under 700 words
      let wordCount = article.content.join(" ").split(/\s+/).filter(Boolean).length;
      if (wordCount < 700 && wordCount > 50) {
        console.log(`  ⏳ Expanding: ${wordCount} words → target 800...`);
        article.content = await expandArticleContent(article, 800);
        wordCount = article.content.join(" ").split(/\s+/).filter(Boolean).length;
      }
      
      // Run review before publishing
      const review = deterministicReview(article);
      article = applyReview(article, review);
      
      // Set retroactive date
      const retroDate = randomDate(startDate, endDate).toISOString();
      article.publishedAt = retroDate;
      article.updatedAt = retroDate;
      
      // Force publish if review passed or content is decent
      if (wordCount >= 700 || article.status === "published") {
        article.status = "published";
        articles.push(article);
        count++;
        console.log(`  ✅ Date: ${retroDate.split('T')[0]}, Words: ${wordCount}, Score: ${review.overallScore}`);
      } else {
        console.log(`  ❌ Too short after expansion (${wordCount} words), skipping`);
      }
    } catch (err) {
      console.error(`  Error on ${t.t}:`, err.message);
    }
    
    // Quick save every 5 to avoid losing data
    if (count % 5 === 0) {
      await saveAllArticles(articles);
    }
  }

  await saveAllArticles(articles);
  console.log(`\n🎉 Retroactive generation completed. Added ${count} articles.`);
}

run().catch(console.error).then(() => process.exit(0));
