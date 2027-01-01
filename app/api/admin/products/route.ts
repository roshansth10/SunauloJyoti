import { asc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { createProductSchema } from "@/lib/content/schemas";
import type { PlacementKey } from "@/lib/content/types";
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

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const categoryId = req.nextUrl.searchParams.get("categoryId") ?? "";
  const status = req.nextUrl.searchParams.get("status") ?? "";

  const [allCats, allProducts, allPlacements] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.displayOrder)),
    db.select().from(products).orderBy(asc(products.displayOrder)),
    db.select().from(productPlacements).orderBy(asc(productPlacements.displayOrder)),
  ]);

  const catMap = new Map(allCats.map((c) => [c.id, c.name]));
  const placementsByProduct = new Map<string, typeof allPlacements>();
  for (const pl of allPlacements) {
    const list = placementsByProduct.get(pl.productId) ?? [];
    list.push(pl);
    placementsByProduct.set(pl.productId, list);
  }

  const filtered = allProducts
    .filter((p) => {
      if (categoryId && p.categoryId !== categoryId) return false;
      if (status && p.status !== status) return false;
      if (q) {
        const hay = `${p.draftData.title} ${p.slug} ${p.draftData.shortDescription} ${catMap.get(p.categoryId) ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .map((p) => ({
      ...p,
      categoryName: catMap.get(p.categoryId) ?? "Uncategorized",
      hasUnpublishedChanges:
        p.status === "published" &&
        (p.categoryId !== p.publishedCategoryId ||
          JSON.stringify(p.draftData) !== JSON.stringify(p.publishedData)),
      placements: (placementsByProduct.get(p.id) ?? []).map((pl) => ({
        placementKey: pl.placementKey,
        displayOrder: pl.displayOrder,
        isDraftEnabled: pl.isDraftEnabled,
        isPublished: pl.isPublished,
        draftOverrides: pl.draftOverrides,
        publishedOverrides: pl.publishedOverrides,
      })),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      publishedAt: p.publishedAt?.toISOString() ?? null,
      archivedAt: p.archivedAt?.toISOString() ?? null,
    }));

  return jsonOk({
    items: filtered,
    categories: allCats.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return jsonError(`${first?.path.join(".") || "Product"}: ${first?.message ?? "Invalid input."}`, 400);
  }

  const db = getDb();
  const [cat] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, parsed.data.categoryId))
    .limit(1);
  if (!cat) {
    return jsonError("Selected category does not exist.", 400);
  }

  const existingProducts = await db.select({ id: products.id, displayOrder: products.displayOrder }).from(products);
  const nextOrder = existingProducts.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;

  const now = new Date();
  const id = parsed.data.slug;

  // Default: new products belong to the main catalogue when published
  const requestedPlacements = parsed.data.placements ?? [
    { placementKey: "catalogue" as PlacementKey, enabled: true, overrides: null },
  ];

  try {
    const created = await db.transaction(async (tx) => {
      const [prod] = await tx
        .insert(products)
        .values({
          id,
          slug: parsed.data.slug,
          categoryId: parsed.data.categoryId,
          publishedCategoryId: null,
          status: "draft",
          displayOrder: nextOrder,
          draftData: parsed.data.data,
          publishedData: null,
          version: 1,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      for (const pl of requestedPlacements) {
        if (!pl.enabled) continue;
        const existing = await tx
          .select({ displayOrder: productPlacements.displayOrder })
          .from(productPlacements)
          .where(eq(productPlacements.placementKey, pl.placementKey));
        const plOrder = existing.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;

        await tx.insert(productPlacements).values({
          id: `pl-${pl.placementKey}-${prod.id}`,
          placementKey: pl.placementKey,
          productId: prod.id,
          displayOrder: plOrder,
          isDraftEnabled: true,
          isPublished: false,
          draftOverrides: pl.overrides ?? null,
          publishedOverrides: null,
          createdAt: now,
          updatedAt: now,
        });
      }

      await recordRevision(tx, {
        entityType: "product",
        entityId: prod.id,
        action: "create_draft",
        version: 1,
        snapshot: {
          slug: prod.slug,
          categoryId: prod.categoryId,
          data: prod.draftData,
          placements: requestedPlacements,
        },
        summary: `Created draft product "${prod.draftData.title}"`,
      });

      return prod;
    });

    return jsonOk(
      {
        item: {
          ...created,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
          publishedAt: null,
          archivedAt: null,
        },
      },
      201
    );
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return jsonError("A product with this slug already exists. Choose a unique slug.", 409);
    }
    return jsonError(err instanceof Error ? err.message : "Could not create product.", 500);
  }
}
