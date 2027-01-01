import { and, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/session";
import { placementKeySchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { productPlacements, products } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

const reorderSchema = z.object({
  placementKey: placementKeySchema.optional(),
  ids: z.array(z.string().trim().min(1)).min(1).max(200),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid reorder payload.", 400);
  }

  const db = getDb();
  const now = new Date();
  const key = parsed.data.placementKey ?? "catalogue";

  await db.transaction(async (tx) => {
    for (let i = 0; i < parsed.data.ids.length; i++) {
      const productId = parsed.data.ids[i];
      if (key === "catalogue") {
        await tx
          .update(products)
          .set({ displayOrder: i, updatedAt: now })
          .where(eq(products.id, productId));
      }
      await tx
        .update(productPlacements)
        .set({ displayOrder: i, updatedAt: now })
        .where(
          and(
            eq(productPlacements.placementKey, key),
            eq(productPlacements.productId, productId)
          )
        );
    }
  });

  revalidatePublicContent(
    [CACHE_TAGS.products, CACHE_TAGS.page("home"), CACHE_TAGS.page("products")],
    ["/", "/products"]
  );

  return jsonOk({ ok: true });
}
