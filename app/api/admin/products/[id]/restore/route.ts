import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { products } from "@/lib/db/schema";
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
  const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!existing) return jsonError("Product not found.", 404);

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(products)
      .set({
        status: "draft",
        archivedAt: null,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(products.id, id))
      .returning();

    await recordRevision(tx, {
      entityType: "product",
      entityId: id,
      action: "restore",
      version: row.version,
      snapshot: { slug: row.slug, categoryId: row.categoryId, data: row.draftData },
      summary: `Restored "${row.draftData.title}" as draft`,
    });

    return row;
  });

  return jsonOk({ item: updated });
}
