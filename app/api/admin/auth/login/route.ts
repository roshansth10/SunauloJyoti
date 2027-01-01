import { type NextRequest, NextResponse } from "next/server";
import { isAdminAuthConfigured } from "@/lib/auth/config";
import { clearPreLoginCsrfCookie, validatePreLoginCsrf } from "@/lib/auth/csrf";
import { verifyAdminCredentials } from "@/lib/auth/password";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import {
  attachSessionCookie,
  createAdminSession,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/content/schemas";
import { jsonError, PRIVATE_HEADERS, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!validatePreLoginCsrf(req)) {
    return jsonError("Security check failed. Please refresh the page and try again.", 403);
  }

  if (!isAdminAuthConfigured()) {
    return jsonError(
      "Admin sign-in is not configured on this server. Set ADMIN_USERNAME and ADMIN_PASSWORD_HASH.",
      503
    );
  }

  const body = await readJsonBody(req);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid username or password.", 400);
  }

  const ip = getClientIp(req.headers);
  const { username, password } = parsed.data;

  const rate = await checkLoginRateLimit(ip, username);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many failed attempts. Please wait and try again." },
      {
        status: 429,
        headers: {
          ...PRIVATE_HEADERS,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  const check = await verifyAdminCredentials(username, password);
  if (!check.ok) {
    await recordLoginFailure(ip, username);
    return jsonError("Invalid username or password.", 401);
  }

  await clearLoginRateLimit(ip, username);

  const previousToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await createAdminSession({
    credentialFingerprint: check.credentialFingerprint,
    ip,
    userAgent: req.headers.get("user-agent") ?? "",
    previousToken,
  });

  const res = NextResponse.json(
    {
      ok: true,
      username: check.username,
      csrfToken: session.csrfToken,
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );

  attachSessionCookie(res, session.rawToken);
  clearPreLoginCsrfCookie(res);
  return res;
}
