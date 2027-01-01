import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { reorderIdsSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = reorderIdsSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid order list.", 400);

  const db = getDb();
  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < parsed.data.ids.length; i++) {
      await tx
        .update(testimonials)
        .set({ displayOrder: i, updatedAt: now })
        .where(eq(testimonials.id, parsed.data.ids[i]));
    }
  });

  revalidatePublicContent([CACHE_TAGS.testimonials, CACHE_TAGS.page("testimonials")], ["/testimonials"]);
  return jsonOk({ ok: true });
}
