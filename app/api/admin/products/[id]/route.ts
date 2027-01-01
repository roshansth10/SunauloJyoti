import { and, asc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { updateProductSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { categories, productPlacements, products } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import {
  isPgUniqueViolation,
  jsonError,
  jsonOk,
  readJsonBody,
} from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [prod] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!prod) return jsonError("Product not found.", 404);

  const [plRows, allCats] = await Promise.all([
    db
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.productId, id))
      .orderBy(asc(productPlacements.displayOrder)),
    db.select().from(categories).orderBy(asc(categories.displayOrder)),
  ]);

  return jsonOk({
    item: {
      ...prod,
      createdAt: prod.createdAt.toISOString(),
      updatedAt: prod.updatedAt.toISOString(),
      publishedAt: prod.publishedAt?.toISOString() ?? null,
      archivedAt: prod.archivedAt?.toISOString() ?? null,
      placements: plRows.map((pl) => ({
        id: pl.id,
        placementKey: pl.placementKey,
        displayOrder: pl.displayOrder,
        isDraftEnabled: pl.isDraftEnabled,
        isPublished: pl.isPublished,
        draftOverrides: pl.draftOverrides,
        publishedOverrides: pl.publishedOverrides,
      })),
    },
    categories: allCats.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await readJsonBody(req);
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return jsonError(`${first?.path.join(".") || "Product"}: ${first?.message ?? "Invalid input."}`, 400);
  }

  const db = getDb();
  const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!existing) return jsonError("Product not found.", 404);

  if (existing.version !== parsed.data.version) {
    return jsonError(
      "This product was modified in another session. Reload to get the latest version before saving.",
      409,
      { conflict: true, currentVersion: existing.version }
    );
  }

  const nextCategoryId = parsed.data.categoryId ?? existing.categoryId;
  const [cat] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, nextCategoryId))
    .limit(1);
  if (!cat) return jsonError("Selected category does not exist.", 400);

  const now = new Date();

  try {
    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(products)
        .set({
          slug: parsed.data.slug ?? existing.slug,
          categoryId: nextCategoryId,
          draftData: parsed.data.data,
          version: existing.version + 1,
          updatedAt: now,
        })
        .where(and(eq(products.id, id), eq(products.version, existing.version)))
        .returning();

      if (!row) {
        throw new Error("CONFLICT");
      }

      if (parsed.data.placements) {
        for (const pl of parsed.data.placements) {
          const [curPl] = await tx
            .select()
            .from(productPlacements)
            .where(
              and(
                eq(productPlacements.placementKey, pl.placementKey),
                eq(productPlacements.productId, id)
              )
            )
            .limit(1);

          if (curPl) {
            await tx
              .update(productPlacements)
              .set({
                isDraftEnabled: pl.enabled,
                draftOverrides: pl.overrides ?? null,
                updatedAt: now,
              })
              .where(eq(productPlacements.id, curPl.id));
          } else if (pl.enabled) {
            const existingOrderRows = await tx
              .select({ displayOrder: productPlacements.displayOrder })
              .from(productPlacements)
              .where(eq(productPlacements.placementKey, pl.placementKey));
            const nextOrder =
              existingOrderRows.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;

            await tx.insert(productPlacements).values({
              id: `pl-${pl.placementKey}-${id}`,
              placementKey: pl.placementKey,
              productId: id,
              displayOrder: nextOrder,
              isDraftEnabled: true,
              isPublished: false,
              draftOverrides: pl.overrides ?? null,
              publishedOverrides: null,
              createdAt: now,
              updatedAt: now,
            });
          }
        }
      }

      await recordRevision(tx, {
        entityType: "product",
        entityId: id,
        action: "save_draft",
        version: row.version,
        snapshot: {
          slug: row.slug,
          categoryId: row.categoryId,
          data: row.draftData,
          placements: parsed.data.placements ?? null,
        },
        summary: `Saved draft edits for "${row.draftData.title}"`,
      });

      return row;
    });

    const plRows = await db
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.productId, id));

    return jsonOk({
      item: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
        publishedAt: updated.publishedAt?.toISOString() ?? null,
        archivedAt: updated.archivedAt?.toISOString() ?? null,
        placements: plRows,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "CONFLICT") {
      return jsonError("Conflict detected. Please reload before saving.", 409, { conflict: true });
    }
    if (isPgUniqueViolation(err)) {
      return jsonError("Slug is already used by another product.", 409);
    }
    return jsonError(err instanceof Error ? err.message : "Failed to save draft.", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!existing) return jsonError("Product not found.", 404);

  if (existing.status !== "archived") {
    return jsonError("Archive the product first before permanently deleting it.", 400);
  }

  await db.delete(products).where(eq(products.id, id));
  return jsonOk({ ok: true });
}
