import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { productPlacements, products } from "@/lib/db/schema";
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
  const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!existing) return jsonError("Product not found.", 404);

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(products)
      .set({
        status: "published",
        publishedCategoryId: existing.categoryId,
        publishedData: existing.draftData,
        publishedAt: now,
        archivedAt: null,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(products.id, id))
      .returning();

    const plRows = await tx
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.productId, id));

    for (const pl of plRows) {
      await tx
        .update(productPlacements)
        .set({
          isPublished: pl.isDraftEnabled,
          publishedOverrides: pl.isDraftEnabled ? pl.draftOverrides : null,
          updatedAt: now,
        })
        .where(eq(productPlacements.id, pl.id));
    }

    await recordRevision(tx, {
      entityType: "product",
      entityId: id,
      action: "publish",
      version: row.version,
      snapshot: {
        slug: row.slug,
        categoryId: row.categoryId,
        data: row.draftData,
      },
      summary: `Published "${row.draftData.title}"`,
    });

    return row;
  });

  revalidatePublicContent(
    [CACHE_TAGS.products, CACHE_TAGS.categories, CACHE_TAGS.page("home"), CACHE_TAGS.page("products")],
    ["/", "/products"]
  );

  return jsonOk({
    item: {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      publishedAt: updated.publishedAt?.toISOString() ?? null,
      archivedAt: updated.archivedAt?.toISOString() ?? null,
    },
  });
}
