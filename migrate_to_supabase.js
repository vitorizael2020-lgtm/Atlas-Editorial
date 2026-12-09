const fs = require('fs');
const { Pool } = require('pg');

async function migrate() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl || dbUrl.includes('[YOUR-PASSWORD]')) {
    console.error("ERRO: Por favor, atualize a senha no arquivo .env.local primeiro!");
    return;
  }

  console.log("Conectando ao Supabase...");
  const pool = new Pool({
    connectionString: dbUrl,
    ssl: dbUrl.includes("sslmode=disable") ? undefined : { rejectUnauthorized: false },
  });

  try {
    // 1. Criar a tabela
    console.log("Criando a tabela 'app_store' (se nao existir)...");
    await pool.query(`
      create table if not exists app_store (
        key text primary key,
        value jsonb not null,
        updated_at timestamptz not null default now()
      )
    `);

    // 2. Ler os dados locais
    console.log("Lendo arquivo local articles.json...");
    const articles = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
    console.log(`Encontrados ${articles.length} artigos locais.`);

    // 3. Inserir no Supabase
    console.log("Enviando artigos para a nuvem...");
    await pool.query(`
      insert into app_store (key, value, updated_at)
      values ($1, $2::jsonb, now())
      on conflict (key)
      do update set value = excluded.value, updated_at = now()
    `, ['articles', JSON.stringify(articles)]);

    console.log("✅ Migração de artigos concluída com sucesso!");
    
    // Migrar logs e state se existirem
    try {
      if (fs.existsSync('data/automation-state.json')) {
        const state = JSON.parse(fs.readFileSync('data/automation-state.json', 'utf8'));
        await pool.query(`
          insert into app_store (key, value, updated_at) values ($1, $2::jsonb, now())
          on conflict (key) do update set value = excluded.value, updated_at = now()
        `, ['automation-state', JSON.stringify(state)]);
        console.log("✅ Migração de status concluída.");
      }
    } catch(e) {}

  } catch (error) {
    console.error("Erro durante a migracao:", error.message);
  } finally {
    await pool.end();
  }
}

migrate();
