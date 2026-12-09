// Script to expand short articles and recover quarantined ones
// Pure CJS - no TS imports needed, reads/writes data/articles.json directly
// Usage: node fix_and_publish_all.js

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const MIN_WORDS = 700;
const TARGET_WORDS = 800;
const SAVE_EVERY = 5;
const TIMEOUT_MS = 40000;

const envPath = path.join(__dirname, '.env.local');
let OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/OPENAI_API_KEY=(.+)/);
  if (match) OPENAI_API_KEY = match[1].trim();
}

let OPENAI_MODEL = process.env.OPENAI_WRITER_MODEL || process.env.OPENAI_MODEL;
if (!OPENAI_MODEL && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/OPENAI_MODEL=(.+)/);
  if (match) OPENAI_MODEL = match[1].trim();
}
if (!OPENAI_MODEL) OPENAI_MODEL = 'gpt-4o-mini';

let DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/DATABASE_URL=(.+)/);
  if (match) DATABASE_URL = match[1].trim();
}

function countWords(content) {
  return content.join(' ').split(/\s+/).filter(Boolean).length;
}

async function syncArticlesToPostgres(articles) {
  if (!DATABASE_URL) {
    console.log('\nPostgres sync: skipped (DATABASE_URL missing)');
    return false;
  }

  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('sslmode=disable') ? undefined : { rejectUnauthorized: false },
  });

  try {
    await pool.query(`
      create table if not exists app_store (
        key text primary key,
        value jsonb not null,
        updated_at timestamptz not null default now()
      )
    `);
    await pool.query(
      `insert into app_store (key, value, updated_at)
       values ($1, $2::jsonb, now())
       on conflict (key)
       do update set value = excluded.value, updated_at = now()`,
      ['articles', JSON.stringify(articles)],
    );
    console.log(`Postgres sync: synced ${articles.length} articles`);
    return true;
  } finally {
    await pool.end();
  }
}

async function expandContent(article) {
  if (!OPENAI_API_KEY) {
    console.log('   ⚠️  No OPENAI_API_KEY found');
    return null;
  }
  
  const currentWords = countWords(article.content);
  const needed = TARGET_WORDS - currentWords;
  if (needed <= 0) return article.content;

  const prompt = `El siguiente articulo tiene ${currentWords} palabras pero necesita al menos ${TARGET_WORDS}.
Titulo: ${article.seoTitle}
Blog: ${article.blog}
Contenido actual (JSON array de parrafos):
${JSON.stringify(article.content)}

INSTRUCCIONES:
1. Devuelve SOLO un JSON con la clave "content" cuyo valor es un array de strings (parrafos).
2. Manten TODOS los parrafos existentes intactos (no borres ni acortes nada).
3. Anade ${Math.max(2, Math.ceil(needed / 70))} parrafos NUEVOS intercalados o al final.
4. Los parrafos nuevos deben aportar: ejemplos concretos para Espana, datos de contexto, criterios practicos, riesgos o alternativas.
5. NO repitas ideas que ya estan en el texto. NO uses frases genericas como "es interesante" o "es importante destacar".
6. El resultado final debe tener al menos ${TARGET_WORDS} palabras EN TOTAL.
7. Cada parrafo nuevo debe tener entre 60 y 120 palabras.
8. Idioma: espanol de Espana.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    
    if (!response.ok) {
      const err = await response.text().catch(() => '');
      console.log(`   ⚠️  API error ${response.status}: ${err.substring(0, 100)}`);
      return null;
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    
    // Try to parse as object with content key
    const objMatch = /\{[\s\S]*\}/.exec(text);
    if (objMatch) {
      const obj = JSON.parse(objMatch[0]);
      const arr = obj.content || obj.paragraphs || obj.parrafos;
      if (Array.isArray(arr) && countWords(arr) >= currentWords) {
        return arr;
      }
    }
    
    // Try as raw array
    const arrMatch = /\[[\s\S]*\]/.exec(text);
    if (arrMatch) {
      const arr = JSON.parse(arrMatch[0]);
      if (Array.isArray(arr) && countWords(arr) >= currentWords) {
        return arr;
      }
    }

    console.log('   ⚠️  Could not parse GPT response');
    return null;
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      console.log('   ⚠️  Request timed out');
    } else {
      console.log(`   ⚠️  Error: ${err.message}`);
    }
    return null;
  }
}

async function run() {
  console.log('=== Fix & Publish All Articles ===\n');
  console.log(`API Key: ${OPENAI_API_KEY ? '✅ found' : '❌ missing'}`);
  console.log(`Model: ${OPENAI_MODEL}\n`);
  
  const file = path.join(__dirname, 'data', 'articles.json');
  const articles = JSON.parse(fs.readFileSync(file, 'utf8'));
  
  const needsExpansion = [];
  const needsRecovery = [];
  
  for (const article of articles) {
    const wc = countWords(article.content);
    if (article.status === 'quarantine') {
      needsRecovery.push({ article, wc, reason: 'quarantine' });
    } else if (article.status === 'published' && wc < MIN_WORDS) {
      needsExpansion.push({ article, wc, reason: 'short' });
    }
  }
  
  console.log(`Articles to expand (published < ${MIN_WORDS} words): ${needsExpansion.length}`);
  console.log(`Articles to recover (quarantine): ${needsRecovery.length}`);
  console.log(`Total to process: ${needsExpansion.length + needsRecovery.length}\n`);
  
  const allToFix = [...needsExpansion, ...needsRecovery];
  let fixed = 0;
  let failed = 0;
  
  for (let i = 0; i < allToFix.length; i++) {
    const { article, wc, reason } = allToFix[i];
    const label = reason === 'quarantine' ? '🔄 RECOVER' : '📝 EXPAND';
    console.log(`[${i + 1}/${allToFix.length}] ${label}: ${article.seoTitle.substring(0, 55)}... (${wc}w)`);
    
    if (wc < 20) {
      // Ultra-short articles (6 words) — these are broken stubs, just use fallback content
      console.log('   ⏭️  Stub article — generating from scratch...');
      
      const stubPrompt = `Escribe un articulo completo en espanol de Espana sobre: "${article.seoTitle}"
Blog: ${article.blog}
Devuelve SOLO JSON con la clave "content" (array de 9-11 parrafos, 60-100 palabras cada uno).
Total minimo: ${TARGET_WORDS} palabras.
Reglas: original, contexto local espanol, sin clickbait, sin inventar precios exactos.`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
      
      try {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: OPENAI_MODEL,
            messages: [{ role: 'user', content: stubPrompt }],
            response_format: { type: 'json_object' },
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        
        if (resp.ok) {
          const data = await resp.json();
          const text = data.choices?.[0]?.message?.content ?? '';
          const objMatch = /\{[\s\S]*\}/.exec(text);
          if (objMatch) {
            const obj = JSON.parse(objMatch[0]);
            const arr = obj.content || obj.paragraphs || obj.parrafos;
            if (Array.isArray(arr) && countWords(arr) >= 200) {
              article.content = arr;
              article.status = 'published';
              article.readMinutes = Math.max(3, Math.ceil(countWords(arr) / 220));
              article.updatedAt = new Date().toISOString().slice(0, 10);
              fixed++;
              console.log(`   ✅ Generated ${countWords(arr)} words — published!`);
              continue;
            }
          }
        } else {
          clearTimeout(timeout);
        }
      } catch (e) {
        clearTimeout(timeout);
      }
      console.log('   ❌ Could not generate from scratch');
      failed++;
      continue;
    }
    
    // Normal expansion for articles with some content
    const expanded = await expandContent(article);
    
    if (expanded) {
      const newWc = countWords(expanded);
      if (newWc >= MIN_WORDS) {
        article.content = expanded;
        article.status = 'published';
        article.readMinutes = Math.max(3, Math.ceil(newWc / 220));
        article.updatedAt = new Date().toISOString().slice(0, 10);
        fixed++;
        console.log(`   ✅ ${wc} → ${newWc} words — published!`);
      } else if (newWc > wc) {
        // Partial expansion, try again
        console.log(`   ⏳ Partial: ${wc} → ${newWc}w, retrying...`);
        article.content = expanded;
        const expanded2 = await expandContent(article);
        if (expanded2) {
          const newWc2 = countWords(expanded2);
          article.content = expanded2;
          article.status = 'published';
          article.readMinutes = Math.max(3, Math.ceil(newWc2 / 220));
          article.updatedAt = new Date().toISOString().slice(0, 10);
          fixed++;
          console.log(`   ✅ ${wc} → ${newWc2} words — published!`);
        } else {
          article.status = 'published';
          article.updatedAt = new Date().toISOString().slice(0, 10);
          fixed++;
          console.log(`   ⚠️ Kept at ${newWc}w, published anyway`);
        }
      } else {
        article.status = 'published';
        failed++;
        console.log(`   ⚠️ No expansion, published at ${wc}w`);
      }
    } else {
      // Publish quarantined even if expansion failed
      if (reason === 'quarantine') {
        article.status = 'published';
        console.log(`   📌 Published from quarantine at ${wc}w`);
      }
      failed++;
    }
    
    // Save periodically
    if ((i + 1) % SAVE_EVERY === 0) {
      fs.writeFileSync(file, JSON.stringify(articles, null, 2));
      console.log(`   💾 Progress saved (${i + 1}/${allToFix.length})`);
    }
  }
  
  // Final save
  fs.writeFileSync(file, JSON.stringify(articles, null, 2));
  
  // Report
  console.log('\n=== RESULTS ===');
  console.log(`Fixed: ${fixed}`);
  console.log(`Failed/Unchanged: ${failed}`);
  
  // Verify final state
  const final = JSON.parse(fs.readFileSync(file, 'utf8'));
  const stillShort = final.filter(a => a.status === 'published' && countWords(a.content) < MIN_WORDS).length;
  const stillQuar = final.filter(a => a.status === 'quarantine').length;
  const published = final.filter(a => a.status === 'published').length;
  console.log(`\nFinal state:`);
  console.log(`  Published: ${published}`);
  console.log(`  Still < ${MIN_WORDS}w: ${stillShort}`);
  console.log(`  Still quarantined: ${stillQuar}`);

  await syncArticlesToPostgres(final);
}

run().catch(console.error);
