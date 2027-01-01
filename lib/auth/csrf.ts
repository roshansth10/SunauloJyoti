import "server-only";
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isSecureCookieEnabled } from "./config";
import { constantTimeStringEqual } from "./password";

export const CSRF_COOKIE_NAME = "sj_admin_csrf";
export const CSRF_HEADER_NAME = "x-csrf-token";

export function generateCsrfToken(): string {
  return randomBytes(32).toString("base64url");
}

function getExpectedOriginCandidates(req: NextRequest): Set<string> {
  const candidates = new Set<string>();
  const host = req.headers.get("host");
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") ?? "https";

  if (host) {
    candidates.add(`https://${host.toLowerCase()}`);
    candidates.add(`http://${host.toLowerCase()}`);
  }
  if (forwardedHost) {
    const first = forwardedHost.split(",")[0]?.trim().toLowerCase();
    if (first) {
      candidates.add(`${forwardedProto.split(",")[0]?.trim() || "https"}://${first}`);
      candidates.add(`https://${first}`);
      candidates.add(`http://${first}`);
    }
  }

  const configuredOrigin = process.env.APP_URL?.trim();
  if (configuredOrigin) {
    try {
      candidates.add(new URL(configuredOrigin).origin.toLowerCase());
    } catch {
      // ignore invalid APP_URL
    }
  }

  return candidates;
}

export function validateSameOrigin(req: NextRequest): boolean {
  const candidates = getExpectedOriginCandidates(req);
  if (candidates.size === 0) return false;

  const originHeader = req.headers.get("origin");
  if (originHeader) {
    if (originHeader === "null") return false;
    try {
      return candidates.has(new URL(originHeader).origin.toLowerCase());
    } catch {
      return false;
    }
  }

  const refererHeader = req.headers.get("referer");
  if (refererHeader) {
    try {
      return candidates.has(new URL(refererHeader).origin.toLowerCase());
    } catch {
      return false;
    }
  }

  // Reject cross-site fetch metadata explicitly if present
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  return false;
}

export function validatePreLoginCsrf(req: NextRequest): boolean {
  if (!validateSameOrigin(req)) return false;
  const cookieToken = req.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = req.headers.get(CSRF_HEADER_NAME);
  if (!cookieToken || !headerToken) return false;
  return constantTimeStringEqual(cookieToken, headerToken);
}

export function validateSessionCsrf(req: NextRequest, expectedToken: string): boolean {
  if (!validateSameOrigin(req)) return false;
  const headerToken = req.headers.get(CSRF_HEADER_NAME);
  if (!headerToken || !expectedToken) return false;
  return constantTimeStringEqual(expectedToken, headerToken);
}

export function attachPreLoginCsrfCookie(res: NextResponse, token: string): void {
  res.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieEnabled(),
    path: "/",
    maxAge: 60 * 60, // 1 hour
  });
}

export function clearPreLoginCsrfCookie(res: NextResponse): void {
  res.cookies.set(CSRF_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieEnabled(),
    path: "/",
    maxAge: 0,
  });
}
