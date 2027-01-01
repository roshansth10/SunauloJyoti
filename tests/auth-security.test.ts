import { hash } from "@node-rs/argon2";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getAdminAuthConfig, hashOpaqueValue } from "@/lib/auth/config";
import { verifyAdminCredentials } from "@/lib/auth/password";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import {
  createAdminSession,
  revokeSessionByToken,
  SESSION_ABSOLUTE_TIMEOUT_MS,
  SESSION_IDLE_TIMEOUT_MS,
  validateSessionToken,
} from "@/lib/auth/session";
import { closeDb, getDb, resetDbForTest } from "@/lib/db";
import { runMigrations } from "@/lib/db/migrate";
import { adminSessions } from "@/lib/db/schema";

describe("Authentication, session expiry, rotation & rate limiting", () => {
  const testUser = "test-owner";
  const testPass = "TestPass!Strong999";
  let testHash = "";

  beforeAll(async () => {
    await resetDbForTest("pglite://memory");
    await runMigrations();
    testHash = await hash(testPass, {
      algorithm: 2, // Argon2id
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
    process.env.ADMIN_USERNAME = testUser;
    process.env.ADMIN_PASSWORD_HASH = testHash;
  });

  afterAll(async () => {
    await closeDb();
  });

  it("fails closed when auth config is missing or not Argon2id", async () => {
    const savedHash = process.env.ADMIN_PASSWORD_HASH;
    process.env.ADMIN_PASSWORD_HASH = "not-an-argon2-hash";
    expect(getAdminAuthConfig()).toBeNull();
    const res = await verifyAdminCredentials(testUser, testPass);
    expect(res.ok).toBe(false);
    process.env.ADMIN_PASSWORD_HASH = savedHash;
  });

  it("verifies valid credentials and rejects invalid ones", async () => {
    const ok = await verifyAdminCredentials(testUser, testPass);
    expect(ok.ok).toBe(true);
    const badPass = await verifyAdminCredentials(testUser, "wrong-password");
    expect(badPass.ok).toBe(false);
    const badUser = await verifyAdminCredentials("someone-else", testPass);
    expect(badUser.ok).toBe(false);
  });

  it("stores only hashed opaque tokens, rotates on login, and enforces idle + absolute expiry", async () => {
    const cfg = getAdminAuthConfig()!;
    const baseTime = new Date("2027-01-01T10:00:00Z");

    const s1 = await createAdminSession({
      credentialFingerprint: cfg.credentialFingerprint,
      ip: "127.0.0.1",
      userAgent: "vitest",
      now: baseTime,
    });

    // Ensure raw token is NOT stored in DB
    const db = getDb();
    const [stored] = await db
      .select()
      .from(adminSessions)
      .where(eq(adminSessions.id, s1.sessionId));
    expect(stored.tokenHash).not.toBe(s1.rawToken);
    expect(stored.tokenHash).toBe(hashOpaqueValue(s1.rawToken));

    // Rotate on second login
    const s2 = await createAdminSession({
      credentialFingerprint: cfg.credentialFingerprint,
      ip: "127.0.0.1",
      userAgent: "vitest",
      previousToken: s1.rawToken,
      now: baseTime,
    });
    expect(await validateSessionToken(s1.rawToken, { now: baseTime, touch: false })).toBeNull();
    expect(await validateSessionToken(s2.rawToken, { now: baseTime, touch: false })).not.toBeNull();

    // Enforce 30-minute idle timeout
    const afterIdle = new Date(baseTime.getTime() + SESSION_IDLE_TIMEOUT_MS + 1000);
    expect(await validateSessionToken(s2.rawToken, { now: afterIdle, touch: false })).toBeNull();

    // Enforce 12-hour absolute timeout even with activity
    const s3 = await createAdminSession({
      credentialFingerprint: cfg.credentialFingerprint,
      ip: "127.0.0.1",
      userAgent: "vitest",
      now: baseTime,
    });
    const afterAbs = new Date(baseTime.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS + 1000);
    expect(await validateSessionToken(s3.rawToken, { now: afterAbs, touch: false })).toBeNull();

    // Logout revocation
    const s4 = await createAdminSession({
      credentialFingerprint: cfg.credentialFingerprint,
      ip: "127.0.0.1",
      userAgent: "vitest",
      now: baseTime,
    });
    await revokeSessionByToken(s4.rawToken);
    expect(await validateSessionToken(s4.rawToken, { now: baseTime, touch: false })).toBeNull();
  });

  it("invalidates active sessions when credentials are rotated", async () => {
    const cfg = getAdminAuthConfig()!;
    const s = await createAdminSession({
      credentialFingerprint: cfg.credentialFingerprint,
      ip: "127.0.0.1",
      userAgent: "vitest",
    });

    const oldHash = process.env.ADMIN_PASSWORD_HASH;
    process.env.ADMIN_PASSWORD_HASH = await hash("AnotherStrong!Pass456", {
      algorithm: 2,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    expect(await validateSessionToken(s.rawToken, { touch: false })).toBeNull();
    process.env.ADMIN_PASSWORD_HASH = oldHash;
  });

  it("enforces persistent database-backed login rate limiting", async () => {
    const ip = "203.0.113.42";
    await clearLoginRateLimit(ip, testUser);

    for (let i = 0; i < 5; i++) {
      const check = await checkLoginRateLimit(ip, testUser);
      expect(check.allowed).toBe(true);
      await recordLoginFailure(ip, testUser);
    }

    const blocked = await checkLoginRateLimit(ip, testUser);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    }
  });
});
