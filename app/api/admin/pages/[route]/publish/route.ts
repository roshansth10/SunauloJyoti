import { and, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { PUBLIC_PAGE_ROUTES } from "@/lib/content/types";
import { getDb } from "@/lib/db";
import { pageSections } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ route: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { route } = await context.params;
  const body = (await readJsonBody(req)) as { sectionId?: string } | null;
  const sectionId = body?.sectionId?.trim();

  const db = getDb();
  const rows = sectionId
    ? await db
        .select()
        .from(pageSections)
        .where(and(eq(pageSections.pageRoute, route), eq(pageSections.id, sectionId)))
    : await db.select().from(pageSections).where(eq(pageSections.pageRoute, route));

  if (rows.length === 0) return jsonError("Section or page not found.", 404);

  const now = new Date();
  await db.transaction(async (tx) => {
    for (const s of rows) {
      const [updated] = await tx
        .update(pageSections)
        .set({
          publishedVisible: s.draftVisible,
          publishedData: s.draftData,
          status: "published",
          publishedAt: now,
          version: s.version + 1,
          updatedAt: now,
        })
        .where(eq(pageSections.id, s.id))
        .returning();

      await recordRevision(tx, {
        entityType: "page_section",
        entityId: s.id,
        action: "publish",
        version: updated.version,
        snapshot: {
          draftVisible: updated.draftVisible,
          draftData: updated.draftData,
        },
        summary: `Published ${route} — ${s.label}`,
      });
    }
  });

  const routeMeta = PUBLIC_PAGE_ROUTES.find((r) => r.route === route);
  revalidatePublicContent(
    [CACHE_TAGS.page(route)],
    routeMeta ? [routeMeta.path] : []
  );

  return jsonOk({ ok: true, publishedCount: rows.length });
}
