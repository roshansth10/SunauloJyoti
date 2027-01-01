import { and, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { reorderIdsSchema } from "@/lib/content/schemas";
import { PUBLIC_PAGE_ROUTES } from "@/lib/content/types";
import { getDb } from "@/lib/db";
import { pageSections } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ route: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { route } = await context.params;
  const body = await readJsonBody(req);
  const parsed = reorderIdsSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid order list.", 400);

  const db = getDb();
  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < parsed.data.ids.length; i++) {
      await tx
        .update(pageSections)
        .set({ displayOrder: i, updatedAt: now })
        .where(
          and(
            eq(pageSections.pageRoute, route),
            eq(pageSections.id, parsed.data.ids[i])
          )
        );
    }
  });

  const routeMeta = PUBLIC_PAGE_ROUTES.find((r) => r.route === route);
  revalidatePublicContent([CACHE_TAGS.page(route)], routeMeta ? [routeMeta.path] : []);
  return jsonOk({ ok: true });
}
