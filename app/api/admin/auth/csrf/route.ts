import { type NextRequest } from "next/server";
import {
  attachPreLoginCsrfCookie,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
} from "@/lib/auth/csrf";
import { SESSION_COOKIE_NAME, validateSessionToken } from "@/lib/auth/session";
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sessionToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (sessionToken) {
    try {
      const session = await validateSessionToken(sessionToken, { touch: false });
      if (session) {
        return jsonOk({ csrfToken: session.csrfToken, authenticated: true });
      }
    } catch {
      // fall through to pre-login token
    }
  }

  const existing = req.cookies.get(CSRF_COOKIE_NAME)?.value;
  const token = existing && existing.length >= 20 ? existing : generateCsrfToken();
  const res = jsonOk({ csrfToken: token, authenticated: false });
  attachPreLoginCsrfCookie(res, token);
  return res;
}
