import { type NextRequest, NextResponse } from "next/server";
import { validateSameOrigin, validateSessionCsrf } from "@/lib/auth/csrf";
import {
  clearSessionCookie,
  revokeSessionByToken,
  SESSION_COOKIE_NAME,
  validateSessionToken,
} from "@/lib/auth/session";
import { jsonError, PRIVATE_HEADERS } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!validateSameOrigin(req)) {
    return jsonError("Cross-origin request rejected.", 403);
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const session = await validateSessionToken(token, { touch: false });
    if (session && !validateSessionCsrf(req, session.csrfToken)) {
      return jsonError("Invalid or missing security token.", 403);
    }
    await revokeSessionByToken(token);
  }

  const res = NextResponse.json({ ok: true }, { status: 200, headers: PRIVATE_HEADERS });
  clearSessionCookie(res);
  return res;
}
