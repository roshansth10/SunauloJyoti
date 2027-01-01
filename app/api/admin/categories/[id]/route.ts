import { eq, or } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { categorySchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import {
  isPgUniqueViolation,
  jsonError,
  jsonOk,
  readJsonBody,
} from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await readJsonBody(req);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid category.", 400);
  }

  const db = getDb();
  try {
    const [updated] = await db
      .update(categories)
      .set({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, id))
      .returning();

    if (!updated) return jsonError("Category not found.", 404);
    revalidatePublicContent([CACHE_TAGS.categories, CACHE_TAGS.products, CACHE_TAGS.page("products")], ["/products"]);
    return jsonOk({ item: updated });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return jsonError("Category name or slug is already in use.", 409);
    }
    return jsonError("Failed to update category.", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await readJsonBody(req)) as { reassignToCategoryId?: string } | null;
  const reassignTo =
    body?.reassignToCategoryId?.trim() ||
    req.nextUrl.searchParams.get("reassignToCategoryId")?.trim() ||
    "";

  const db = getDb();
  const [cat] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  if (!cat) return jsonError("Category not found.", 404);

  const affected = await db
    .select({ id: products.id, title: products.draftData })
    .from(products)
    .where(or(eq(products.categoryId, id), eq(products.publishedCategoryId, id)));

  if (affected.length > 0 && !reassignTo) {
    return jsonError(
      `This category is used by ${affected.length} product(s). Choose a category to reassign them to before deleting.`,
      409,
      { inUseCount: affected.length, requiresReassignment: true }
    );
  }

  if (reassignTo && reassignTo === id) {
    return jsonError("Choose a different category for reassignment.", 400);
  }

  if (reassignTo) {
    const [target] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, reassignTo))
      .limit(1);
    if (!target) {
      return jsonError("Reassignment target category does not exist.", 400);
    }
  }

  await db.transaction(async (tx) => {
    if (affected.length > 0 && reassignTo) {
      await tx
        .update(products)
        .set({ categoryId: reassignTo, updatedAt: new Date() })
        .where(eq(products.categoryId, id));
      await tx
        .update(products)
        .set({ publishedCategoryId: reassignTo, updatedAt: new Date() })
        .where(eq(products.publishedCategoryId, id));
    }
    await tx.delete(categories).where(eq(categories.id, id));
  });

  revalidatePublicContent([CACHE_TAGS.categories, CACHE_TAGS.products, CACHE_TAGS.page("products")], ["/products"]);
  return jsonOk({ ok: true, reassignedCount: affected.length });
}
