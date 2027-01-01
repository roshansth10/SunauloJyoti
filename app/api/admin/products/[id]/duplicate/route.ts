import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { productPlacements, products } from "@/lib/db/schema";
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
  const [source] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!source) return jsonError("Product not found.", 404);

  const suffix = Date.now().toString(36).slice(-4);
  const newSlug = `${source.slug}-copy-${suffix}`.slice(0, 120);
  const newId = newSlug;
  const now = new Date();
  const all = await db.select({ displayOrder: products.displayOrder }).from(products);
  const nextOrder = all.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;

  const created = await db.transaction(async (tx) => {
    const draftCopy = {
      ...source.draftData,
      title: `${source.draftData.title} (Copy)`.slice(0, 120),
    };
    const [row] = await tx
      .insert(products)
      .values({
        id: newId,
        slug: newSlug,
        categoryId: source.categoryId,
        publishedCategoryId: null,
        status: "draft",
        displayOrder: nextOrder,
        draftData: draftCopy,
        publishedData: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await tx.insert(productPlacements).values({
      id: `pl-catalogue-${newId}`,
      placementKey: "catalogue",
      productId: newId,
      displayOrder: nextOrder,
      isDraftEnabled: true,
      isPublished: false,
      draftOverrides: null,
      publishedOverrides: null,
      createdAt: now,
      updatedAt: now,
    });

    await recordRevision(tx, {
      entityType: "product",
      entityId: newId,
      action: "duplicate",
      version: 1,
      snapshot: { slug: row.slug, categoryId: row.categoryId, data: row.draftData },
      summary: `Duplicated from "${source.draftData.title}"`,
    });

    return row;
  });

  return jsonOk({ item: created }, 201);
}
