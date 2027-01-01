import { asc } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { PUBLIC_PAGE_ROUTES } from "@/lib/content/types";
import { getDb } from "@/lib/db";
import { pageSections } from "@/lib/db/schema";
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const all = await db.select().from(pageSections).orderBy(asc(pageSections.displayOrder));

  const pages = PUBLIC_PAGE_ROUTES.map((meta) => {
    const sections = all.filter((s) => s.pageRoute === meta.route);
    const hasDraftChanges = sections.some(
      (s) =>
        s.status === "draft" ||
        s.draftVisible !== s.publishedVisible ||
        JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData)
    );
    const latestUpdate = sections.reduce<Date | null>(
      (max, s) => (!max || s.updatedAt > max ? s.updatedAt : max),
      null
    );
    return {
      ...meta,
      sectionCount: sections.length,
      hasDraftChanges,
      updatedAt: latestUpdate?.toISOString() ?? null,
    };
  });

  return jsonOk({ pages });
}
