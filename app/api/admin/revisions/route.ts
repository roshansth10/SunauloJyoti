import { and, desc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { contentRevisions } from "@/lib/db/schema";
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const entityType = req.nextUrl.searchParams.get("entityType") ?? "";
  const entityId = req.nextUrl.searchParams.get("entityId") ?? "";

  const db = getDb();
  const rows =
    entityType && entityId
      ? await db
          .select()
          .from(contentRevisions)
          .where(
            and(
              eq(contentRevisions.entityType, entityType),
              eq(contentRevisions.entityId, entityId)
            )
          )
          .orderBy(desc(contentRevisions.createdAt))
          .limit(30)
      : await db
          .select()
          .from(contentRevisions)
          .orderBy(desc(contentRevisions.createdAt))
          .limit(50);

  return jsonOk({
    items: rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
