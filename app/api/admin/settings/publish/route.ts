import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { ALL_PUBLIC_PATHS, CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const [existing] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "global"))
    .limit(1);
  if (!existing) return jsonError("Settings not found.", 404);

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(siteSettings)
      .set({
        publishedData: existing.draftData,
        publishedAt: now,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(siteSettings.id, "global"))
      .returning();

    await recordRevision(tx, {
      entityType: "site_settings",
      entityId: "global",
      action: "publish",
      version: row.version,
      snapshot: { draftData: row.draftData },
      summary: "Published global site settings",
    });

    return row;
  });

  revalidatePublicContent(
    [
      CACHE_TAGS.settings,
      CACHE_TAGS.products,
      CACHE_TAGS.page("home"),
      CACHE_TAGS.page("products"),
      CACHE_TAGS.page("contact"),
      CACHE_TAGS.page("help-faq"),
      CACHE_TAGS.page("privacy-policy"),
      CACHE_TAGS.page("terms-and-conditions"),
    ],
    ALL_PUBLIC_PATHS
  );

  return jsonOk({ settings: updated });
}
