const { Pool } = require('pg');
const fs = require('fs');


async function sync() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  const articles = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
  console.log(`Syncing ${articles.length} articles with FIXED images to Postgres DB...`);
  
  await pool.query(
    `insert into app_store (key, value, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (key)
     do update set value = excluded.value, updated_at = now()`,
    ['articles', JSON.stringify(articles)]
  );
  
  console.log("Done!");
  process.exit(0);
}

sync();
