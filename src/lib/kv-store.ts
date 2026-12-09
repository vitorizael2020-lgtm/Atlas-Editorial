import { Pool } from "pg";

let pool: Pool | null = null;
let initialized = false;
let initializePromise: Promise<Pool | null> | null = null;

function shouldUseDatabase() {
  if (!process.env.DATABASE_URL) return false;
  if (process.env.USE_DATABASE_DURING_BUILD === "true") return true;
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  if (process.env.npm_lifecycle_event === "build") return false;
  return true;
}

function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || !shouldUseDatabase()) return null;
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
        create table if not exists app_store (
          key text primary key,
          value jsonb not null,
          updated_at timestamptz not null default now()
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

export async function readStoreValue<T>(key: string) {
  const db = await ensureTable();
  if (!db) return null;
  const result = await db.query<{ value: T }>(
    "select value from app_store where key = $1",
    [key],
  );
  return result.rows[0]?.value ?? null;
}

export async function writeStoreValue<T>(key: string, value: T) {
  const db = await ensureTable();
  if (!db) return false;
  await db.query(
    `insert into app_store (key, value, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (key)
     do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
  return true;
}
