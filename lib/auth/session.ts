import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { adminSessions } from "@/lib/db/schema";
import { getAdminAuthConfig, hashOpaqueValue, isSecureCookieEnabled } from "./config";
import { generateCsrfToken, validateSessionCsrf } from "./csrf";

export const SESSION_COOKIE_NAME = "sj_admin_session";
export const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const SESSION_ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface ActiveAdminSession {
  id: string;
  username: string;
  csrfToken: string;
  createdAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;
}

export async function createAdminSession(params: {
  credentialFingerprint: string;
  ip: string;
  userAgent: string;
  previousToken?: string | null;
  now?: Date;
}): Promise<{ rawToken: string; csrfToken: string; sessionId: string; expiresAt: Date }> {
  const db = getDb();
  const now = params.now ?? new Date();

  // Rotate: revoke any prior session token passed on login
  if (params.previousToken) {
    const prevHash = hashOpaqueValue(params.previousToken);
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(and(eq(adminSessions.tokenHash, prevHash), isNull(adminSessions.revokedAt)));
  }

  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashOpaqueValue(rawToken);
  const csrfToken = generateCsrfToken();
  const sessionId = randomUUID();
  const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS);

  await db.insert(adminSessions).values({
    id: sessionId,
    tokenHash,
    csrfToken,
    credentialFingerprint: params.credentialFingerprint,
    ipHash: hashOpaqueValue(params.ip || "unknown"),
    userAgent: (params.userAgent || "").slice(0, 255),
    createdAt: now,
    lastActivityAt: now,
    expiresAt,
    revokedAt: null,
  });

  return { rawToken, csrfToken, sessionId, expiresAt };
}

export async function validateSessionToken(
  rawToken: string | undefined | null,
  options: { touch?: boolean; now?: Date } = {}
): Promise<ActiveAdminSession | null> {
  if (!rawToken) return null;

  const config = getAdminAuthConfig();
  if (!config) return null; // Fail closed

  const db = getDb();
  const now = options.now ?? new Date();
  const tokenHash = hashOpaqueValue(rawToken);

  const [session] = await db
    .select()
    .from(adminSessions)
    .where(and(eq(adminSessions.tokenHash, tokenHash), isNull(adminSessions.revokedAt)))
    .limit(1);

  if (!session) return null;

  // Invalidate automatically if admin credentials were rotated
  if (session.credentialFingerprint !== config.credentialFingerprint) {
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(eq(adminSessions.id, session.id));
    return null;
  }

  // Enforce absolute 12h expiry
  if (now.getTime() >= session.expiresAt.getTime()) {
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(eq(adminSessions.id, session.id));
    return null;
  }

  // Enforce 30m idle expiry
  if (now.getTime() - session.lastActivityAt.getTime() >= SESSION_IDLE_TIMEOUT_MS) {
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(eq(adminSessions.id, session.id));
    return null;
  }

  let effectiveLastActivity = session.lastActivityAt;
  if (options.touch !== false) {
    // Update activity timestamp in DB (throttle to avoid excessive writes every sub-second)
    if (now.getTime() - session.lastActivityAt.getTime() > 15_000) {
      await db
        .update(adminSessions)
        .set({ lastActivityAt: now })
        .where(eq(adminSessions.id, session.id));
      effectiveLastActivity = now;
    }
  }

  return {
    id: session.id,
    username: config.username,
    csrfToken: session.csrfToken,
    createdAt: session.createdAt,
    lastActivityAt: effectiveLastActivity,
    expiresAt: session.expiresAt,
  };
}

export async function revokeSessionByToken(rawToken: string | undefined | null): Promise<void> {
  if (!rawToken) return;
  const db = getDb();
  const tokenHash = hashOpaqueValue(rawToken);
  await db
    .update(adminSessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(adminSessions.tokenHash, tokenHash), isNull(adminSessions.revokedAt)));
}

export function attachSessionCookie(res: NextResponse, rawToken: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieEnabled(),
    path: "/",
    maxAge: Math.floor(SESSION_ABSOLUTE_TIMEOUT_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieEnabled(),
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<ActiveAdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return await validateSessionToken(token, { touch: true });
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<ActiveAdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin");
  }
  return session;
}

export async function requireAdminApiSession(
  req: NextRequest,
  options: { requireCsrf?: boolean } = {}
): Promise<
  | { ok: true; session: ActiveAdminSession }
  | { ok: false; response: NextResponse }
> {
  const method = req.method.toUpperCase();
  const needsCsrf =
    options.requireCsrf ?? (method !== "GET" && method !== "HEAD" && method !== "OPTIONS");

  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await validateSessionToken(token, { touch: true });

    if (!session) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Authentication required. Please sign in again." },
          { status: 401, headers: { "Cache-Control": "no-store, private" } }
        ),
      };
    }

    if (needsCsrf && !validateSessionCsrf(req, session.csrfToken)) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Invalid or missing security token. Please refresh and try again." },
          { status: 403, headers: { "Cache-Control": "no-store, private" } }
        ),
      };
    }

    return { ok: true, session };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unable to verify session." },
        { status: 500, headers: { "Cache-Control": "no-store, private" } }
      ),
    };
  }
}
