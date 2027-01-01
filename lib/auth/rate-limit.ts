import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { loginRateLimits } from "@/lib/db/schema";
import { hashOpaqueValue } from "./config";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCK_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_IP = 10;
const MAX_ATTEMPTS_PER_IP_USER = 5;

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

function makeKeys(ip: string, username: string): { ipKey: string; comboKey: string } {
  const normalizedIp = ip.trim().toLowerCase() || "unknown";
  const normalizedUser = username.trim().toLowerCase();
  return {
    ipKey: `ip:${hashOpaqueValue(normalizedIp)}`,
    comboKey: `ip_user:${hashOpaqueValue(`${normalizedIp}\0${normalizedUser}`)}`,
  };
}

export async function checkLoginRateLimit(
  ip: string,
  username: string,
  now = new Date()
): Promise<{ allowed: true } | { allowed: false; retryAfterSeconds: number }> {
  const db = getDb();
  const { ipKey, comboKey } = makeKeys(ip, username);

  const checks: { key: string; max: number }[] = [
    { key: comboKey, max: MAX_ATTEMPTS_PER_IP_USER },
    { key: ipKey, max: MAX_ATTEMPTS_PER_IP },
  ];

  let maxRetrySeconds = 0;

  for (const check of checks) {
    const [row] = await db
      .select()
      .from(loginRateLimits)
      .where(eq(loginRateLimits.key, check.key))
      .limit(1);

    if (!row) continue;

    if (row.lockedUntil && row.lockedUntil.getTime() > now.getTime()) {
      const secs = Math.max(1, Math.ceil((row.lockedUntil.getTime() - now.getTime()) / 1000));
      maxRetrySeconds = Math.max(maxRetrySeconds, secs);
      continue;
    }

    const windowExpired = now.getTime() - row.windowStart.getTime() > WINDOW_MS;
    if (!windowExpired && row.attempts >= check.max) {
      const secs = Math.max(1, Math.ceil((row.windowStart.getTime() + WINDOW_MS - now.getTime()) / 1000));
      maxRetrySeconds = Math.max(maxRetrySeconds, secs);
    }
  }

  if (maxRetrySeconds > 0) {
    return { allowed: false, retryAfterSeconds: maxRetrySeconds };
  }

  return { allowed: true };
}

export async function recordLoginFailure(
  ip: string,
  username: string,
  now = new Date()
): Promise<void> {
  const db = getDb();
  const { ipKey, comboKey } = makeKeys(ip, username);

  const entries: { key: string; max: number }[] = [
    { key: comboKey, max: MAX_ATTEMPTS_PER_IP_USER },
    { key: ipKey, max: MAX_ATTEMPTS_PER_IP },
  ];

  for (const entry of entries) {
    const [existing] = await db
      .select()
      .from(loginRateLimits)
      .where(eq(loginRateLimits.key, entry.key))
      .limit(1);

    if (!existing) {
      await db
        .insert(loginRateLimits)
        .values({
          key: entry.key,
          attempts: 1,
          windowStart: now,
          lockedUntil: null,
          updatedAt: now,
        })
        .onConflictDoNothing();
      continue;
    }

    const windowExpired = now.getTime() - existing.windowStart.getTime() > WINDOW_MS;
    const nextAttempts = windowExpired ? 1 : existing.attempts + 1;
    const nextWindowStart = windowExpired ? now : existing.windowStart;
    const nextLockedUntil =
      nextAttempts >= entry.max ? new Date(now.getTime() + LOCK_MS) : null;

    await db
      .update(loginRateLimits)
      .set({
        attempts: nextAttempts,
        windowStart: nextWindowStart,
        lockedUntil: nextLockedUntil,
        updatedAt: now,
      })
      .where(eq(loginRateLimits.key, entry.key));
  }
}

export async function clearLoginRateLimit(ip: string, username: string): Promise<void> {
  const db = getDb();
  const { comboKey } = makeKeys(ip, username);
  await db.delete(loginRateLimits).where(eq(loginRateLimits.key, comboKey));
}
