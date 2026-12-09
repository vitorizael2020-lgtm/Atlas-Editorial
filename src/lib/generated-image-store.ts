import { Pool } from "pg";

let pool: Pool | null = null;
let initialized = false;
let initializePromise: Promise<Pool | null> | null = null;

export type GeneratedArticleImage = {
  blog: string;
  slug: string;
  contentType: string;
  data: Buffer;
  model: string;
  size: string;
  quality: string;
  prompt: string;
  createdAt: string;
  updatedAt: string;
};

export type GeneratedImageStorageStats = {
  count: number;
  dataBytes: number;
  tableBytes: number;
  maxBytes: number;
  overLimit: boolean;
  largest: {
    blog: string;
    slug: string;
    bytes: number;
    updatedAt: string;
  }[];
};

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX ?? "1"),
      idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS ?? "5000"),
      connectionTimeoutMillis: Number(process.env.PG_CONNECTION_TIMEOUT_MS ?? "5000"),
      allowExitOnIdle: true,
      ssl: connectionString.includes("sslmode=disable")
        ? undefined
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureTable() {
  const db = getPool();
  if (!db || initialized) return db;
  if (!initializePromise) {
    initializePromise = db
      .query(`
        create table if not exists generated_article_images (
          blog text not null,
          slug text not null,
          content_type text not null,
          data bytea not null,
          model text not null,
          size text not null,
          quality text not null,
          prompt text not null,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now(),
          primary key (blog, slug)
        )
      `)
      .then(() => {
        initialized = true;
        return db;
      })
      .catch((error) => {
        initializePromise = null;
        throw error;
      });
  }
  return initializePromise;
}

export function generatedImageStorageLimitBytes() {
  const maxMb = Number(process.env.GENERATED_IMAGE_DB_MAX_MB ?? "180");
  const safeMaxMb = Number.isFinite(maxMb) && maxMb > 0 ? maxMb : 180;
  return Math.round(safeMaxMb * 1024 * 1024);
}

export async function getGeneratedImageStorageStats() {
  const db = await ensureTable();
  if (!db) return null;

  const [summary, largest] = await Promise.all([
    db.query<{
      count: string;
      data_bytes: string;
      table_bytes: string;
    }>(
      `select
         count(*)::text as count,
         coalesce(sum(octet_length(data)), 0)::text as data_bytes,
         pg_total_relation_size('generated_article_images')::text as table_bytes
       from generated_article_images`,
    ),
    db.query<{
      blog: string;
      slug: string;
      bytes: string;
      updated_at: Date;
    }>(
      `select blog, slug, octet_length(data)::text as bytes, updated_at
       from generated_article_images
       order by octet_length(data) desc
       limit 5`,
    ),
  ]);

  const dataBytes = Number(summary.rows[0]?.data_bytes ?? 0);
  const tableBytes = Number(summary.rows[0]?.table_bytes ?? 0);
  const maxBytes = generatedImageStorageLimitBytes();

  return {
    count: Number(summary.rows[0]?.count ?? 0),
    dataBytes,
    tableBytes,
    maxBytes,
    overLimit: tableBytes > maxBytes,
    largest: largest.rows.map((row) => ({
      blog: row.blog,
      slug: row.slug,
      bytes: Number(row.bytes),
      updatedAt: row.updated_at.toISOString(),
    })),
  } satisfies GeneratedImageStorageStats;
}

export async function pruneGeneratedArticleImages({
  keepLatest = 60,
  minKeep = 20,
  targetMaxBytes = generatedImageStorageLimitBytes(),
}: {
  keepLatest?: number;
  minKeep?: number;
  targetMaxBytes?: number;
} = {}) {
  const db = await ensureTable();
  if (!db) {
    return {
      removed: 0,
      freedBytes: 0,
      changes: [] as { path: string; bytes: number }[],
      before: null as GeneratedImageStorageStats | null,
      after: null as GeneratedImageStorageStats | null,
    };
  }

  const before = await getGeneratedImageStorageStats();
  const safeKeepLatest = Math.max(1, Math.floor(keepLatest));
  const safeMinKeep = Math.max(0, Math.min(Math.floor(minKeep), safeKeepLatest));
  const safeTargetMaxBytes = Math.max(1, Math.floor(targetMaxBytes));

  const deleted = await db.query<{
    blog: string;
    slug: string;
    bytes: string;
  }>(
    `with ranked as (
       select
         blog,
         slug,
         octet_length(data) as bytes,
         row_number() over (order by updated_at desc, blog, slug) as position,
         sum(octet_length(data)) over (
           order by updated_at desc, blog, slug
           rows between unbounded preceding and current row
         ) as cumulative_bytes
       from generated_article_images
     )
     delete from generated_article_images image
     using ranked
     where image.blog = ranked.blog
       and image.slug = ranked.slug
       and (
         ranked.position > $1
         or (ranked.position > $2 and ranked.cumulative_bytes > $3)
       )
     returning image.blog, image.slug, octet_length(image.data)::text as bytes`,
    [safeKeepLatest, safeMinKeep, safeTargetMaxBytes],
  );

  const changes = deleted.rows.map((row) => ({
    path: `${row.blog}/${row.slug}`,
    bytes: Number(row.bytes),
  }));

  return {
    removed: changes.length,
    freedBytes: changes.reduce((total, change) => total + change.bytes, 0),
    changes,
    before,
    after: await getGeneratedImageStorageStats(),
  };
}

export async function vacuumGeneratedArticleImages() {
  const db = await ensureTable();
  if (!db) return null;

  await db.query("vacuum (full, analyze) generated_article_images");
  return getGeneratedImageStorageStats();
}

export async function saveGeneratedArticleImage(input: {
  blog: string;
  slug: string;
  contentType: string;
  data: Buffer;
  model: string;
  size: string;
  quality: string;
  prompt: string;
}) {
  const db = await ensureTable();
  if (!db) return false;
  await db.query(
    `insert into generated_article_images
      (blog, slug, content_type, data, model, size, quality, prompt, created_at, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, now(), now())
     on conflict (blog, slug)
     do update set
       content_type = excluded.content_type,
       data = excluded.data,
       model = excluded.model,
       size = excluded.size,
       quality = excluded.quality,
       prompt = excluded.prompt,
       updated_at = now()`,
    [
      input.blog,
      input.slug,
      input.contentType,
      input.data,
      input.model,
      input.size,
      input.quality,
      input.prompt,
    ],
  );
  return true;
}

export async function getGeneratedArticleImage(blog: string, slug: string) {
  const db = await ensureTable();
  if (!db) return null;
  const result = await db.query<{
    blog: string;
    slug: string;
    content_type: string;
    data: Buffer;
    model: string;
    size: string;
    quality: string;
    prompt: string;
    created_at: Date;
    updated_at: Date;
  }>(
    `select blog, slug, content_type, data, model, size, quality, prompt, created_at, updated_at
     from generated_article_images
     where blog = $1 and slug = $2`,
    [blog, slug],
  );

  const row = result.rows[0];
  if (!row) return null;
  return {
    blog: row.blog,
    slug: row.slug,
    contentType: row.content_type,
    data: row.data,
    model: row.model,
    size: row.size,
    quality: row.quality,
    prompt: row.prompt,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  } satisfies GeneratedArticleImage;
}
