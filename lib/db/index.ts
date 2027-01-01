import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzleNodePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema> | PgliteDatabase<typeof schema>;

type DbState = {
  db: AppDb;
  kind: "pg" | "pglite";
  url: string;
  pool?: Pool;
  pglite?: PGlite;
};

declare global {
  // eslint-disable-next-line no-var
  var __sunauloDbState: DbState | undefined;
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL to your PostgreSQL connection string (or pglite://./.data/local-pg for local testing)."
    );
  }
  return url;
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
}

export function normalizePostgresConnectionUrl(rawUrl: string): {
  connectionString: string;
  ssl: { rejectUnauthorized: true } | undefined;
} {
  const parsed = new URL(rawUrl);
  const hostname = parsed.hostname.toLowerCase();
  const isNeonHost = hostname === "neon.tech" || hostname.endsWith(".neon.tech");
  const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();

  if (sslMode === "disable") {
    return { connectionString: parsed.toString(), ssl: undefined };
  }

  if (
    sslMode === "require" ||
    sslMode === "prefer" ||
    sslMode === "verify-ca" ||
    (isNeonHost && !sslMode)
  ) {
    parsed.searchParams.set("sslmode", "verify-full");
    return { connectionString: parsed.toString(), ssl: { rejectUnauthorized: true } };
  }

  if (sslMode === "verify-full" || isNeonHost) {
    return { connectionString: parsed.toString(), ssl: { rejectUnauthorized: true } };
  }

  return { connectionString: parsed.toString(), ssl: undefined };
}

function createDbState(url: string): DbState {
  if (url.startsWith("pglite://")) {
    if (isVercelRuntime()) {
      throw new Error(
        "pglite:// database URLs are disabled on Vercel. Configure DATABASE_URL to your Neon PostgreSQL connection string."
      );
    }

    if (
      process.env.NODE_ENV === "production" &&
      process.env.ALLOW_LOCAL_PGLITE !== "true"
    ) {
      throw new Error(
        "pglite:// database URLs are disabled in production unless ALLOW_LOCAL_PGLITE=true is explicitly set for local verification."
      );
    }

    const target = url.slice("pglite://".length);
    if (!target || target === "memory" || target === ":memory:") {
      const pglite = new PGlite();
      const db = drizzlePglite(pglite, { schema });
      return { db, kind: "pglite", url, pglite };
    }

    const resolvedDir = path.isAbsolute(target)
      ? target
      : path.resolve(process.cwd(), target);
    mkdirSync(resolvedDir, { recursive: true });
    const pglite = new PGlite(resolvedDir);
    const db = drizzlePglite(pglite, { schema });
    return { db, kind: "pglite", url, pglite };
  }

  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    const { connectionString, ssl } = normalizePostgresConnectionUrl(url);

    const pool = new Pool({
      connectionString,
      ssl,
      max: Number(process.env.DATABASE_POOL_MAX ?? "10"),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });

    const db = drizzleNodePg(pool, { schema });
    return { db, kind: "pg", url, pool };
  }

  throw new Error(
    `Unsupported DATABASE_URL protocol. Expected postgresql://, postgres://, or pglite://.`
  );
}

export function getDbState(): DbState {
  const url = getDatabaseUrl();
  if (globalThis.__sunauloDbState && globalThis.__sunauloDbState.url === url) {
    return globalThis.__sunauloDbState;
  }
  const state = createDbState(url);
  globalThis.__sunauloDbState = state;
  return state;
}

export function getDb(): AppDb {
  return getDbState().db;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export async function closeDb(): Promise<void> {
  const state = globalThis.__sunauloDbState;
  if (!state) return;
  globalThis.__sunauloDbState = undefined;
  if (state.pool) {
    await state.pool.end();
  }
  if (state.pglite) {
    await state.pglite.close();
  }
}

export async function resetDbForTest(databaseUrl: string): Promise<AppDb> {
  await closeDb();
  process.env.DATABASE_URL = databaseUrl;
  return getDb();
}
