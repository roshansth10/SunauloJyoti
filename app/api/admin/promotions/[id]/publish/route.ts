import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { promotions } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [existing] = await db.select().from(promotions).where(eq(promotions.id, id)).limit(1);
  if (!existing) return jsonError("Promotion not found.", 404);

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(promotions)
      .set({
        publishedData: existing.draftData,
        status: "published",
        publishedAt: now,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(promotions.id, id))
      .returning();

    await recordRevision(tx, {
      entityType: "promotion",
      entityId: id,
      action: "publish",
      version: row.version,
      snapshot: { draftData: row.draftData },
      summary: `Published promotion "${id}"`,
    });

    return row;
  });

  revalidatePublicContent(
    [CACHE_TAGS.promotions, CACHE_TAGS.page("home"), CACHE_TAGS.page("products")],
    ["/", "/products"]
  );

  return jsonOk({ item: updated });
}
