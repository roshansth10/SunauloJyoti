import { asc } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { categorySchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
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
  const [allCats, allProducts] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.displayOrder)),
    db.select({ id: products.id, categoryId: products.categoryId, publishedCategoryId: products.publishedCategoryId }).from(products),
  ]);

  const counts = new Map<string, number>();
  for (const p of allProducts) {
    counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    if (p.publishedCategoryId && p.publishedCategoryId !== p.categoryId) {
      counts.set(p.publishedCategoryId, (counts.get(p.publishedCategoryId) ?? 0) + 1);
    }
  }

  return jsonOk({
    items: allCats.map((c) => ({
      ...c,
      productCount: counts.get(c.id) ?? 0,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid category.", 400);
  }

  const db = getDb();
  const existing = await db.select({ displayOrder: categories.displayOrder }).from(categories);
  const nextOrder = existing.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;
  const now = new Date();
  const id = `cat-${parsed.data.slug}`;

  try {
    const [created] = await db
      .insert(categories)
      .values({
        id,
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        displayOrder: nextOrder,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return jsonOk({ item: { ...created, productCount: 0 } }, 201);
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return jsonError("A category with that name or slug already exists.", 409);
    }
    return jsonError("Failed to create category.", 500);
  }
}
