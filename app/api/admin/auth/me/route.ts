import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req, { requireCsrf: false });
  if (!auth.ok) return auth.response;

  return jsonOk({
    authenticated: true,
    username: auth.session.username,
    csrfToken: auth.session.csrfToken,
    expiresAt: auth.session.expiresAt.toISOString(),
  });
}
