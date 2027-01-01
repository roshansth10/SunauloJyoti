import { afterEach, describe, expect, it, vi } from "vitest";
import { parse as parsePgConnectionString } from "pg-connection-string";
import { closeDb, normalizePostgresConnectionUrl, resetDbForTest } from "@/lib/db";
import { isLocalMediaStorageAllowed } from "@/lib/media/storage";

const originalEnv = { ...process.env };

afterEach(async () => {
  await closeDb();
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe("PostgreSQL SSL normalization", () => {
  it("upgrades sslmode=require, prefer, and verify-ca to verify-full with strict TLS", () => {
    for (const mode of ["require", "prefer", "verify-ca"]) {
      const url = `postgresql://user:pass@ep-demo.ap-southeast-1.aws.neon.tech/neondb?sslmode=${mode}`;
      const normalized = normalizePostgresConnectionUrl(url);
      expect(normalized.connectionString).toContain("sslmode=verify-full");
      expect(normalized.connectionString).not.toContain("uselibpqcompat");
      expect(normalized.ssl).toEqual({ rejectUnauthorized: true });
    }
  });

  it("adds sslmode=verify-full to bare Neon URLs without weakening TLS", () => {
    const normalized = normalizePostgresConnectionUrl(
      "postgresql://user:pass@ep-demo-pooler.ap-southeast-1.aws.neon.tech/neondb"
    );
    expect(normalized.connectionString).toContain("sslmode=verify-full");
    expect(normalized.ssl).toEqual({ rejectUnauthorized: true });
  });

  it("preserves sslmode=verify-full and emits zero pg-connection-string security warnings", () => {
    const warnSpy = vi.spyOn(process, "emitWarning").mockImplementation(() => undefined);
    const normalized = normalizePostgresConnectionUrl(
      "postgresql://user:pass@ep-demo-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=verify-full"
    );
    parsePgConnectionString(normalized.connectionString);
    expect(normalized.ssl).toEqual({ rejectUnauthorized: true });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("respects explicit sslmode=disable for local non-Neon PostgreSQL", () => {
    const normalized = normalizePostgresConnectionUrl(
      "postgresql://postgres:postgres@localhost:5432/testdb?sslmode=disable"
    );
    expect(normalized.ssl).toBeUndefined();
    expect(normalized.connectionString).toContain("sslmode=disable");
  });
});

describe("Vercel production storage & database guards", () => {
  it("blocks local disk media storage on Vercel even if ALLOW_LOCAL_MEDIA_STORAGE=true", () => {
    process.env.VERCEL = "1";
    process.env.ALLOW_LOCAL_MEDIA_STORAGE = "true";
    expect(isLocalMediaStorageAllowed()).toBe(false);

    delete process.env.VERCEL;
    process.env.VERCEL_ENV = "preview";
    expect(isLocalMediaStorageAllowed()).toBe(false);
  });

  it("blocks pglite:// on Vercel even if ALLOW_LOCAL_PGLITE=true", async () => {
    process.env.VERCEL = "1";
    process.env.ALLOW_LOCAL_PGLITE = "true";
    await expect(resetDbForTest("pglite://./.data/should-not-open")).rejects.toThrow(
      /disabled on Vercel/i
    );
  });
});
