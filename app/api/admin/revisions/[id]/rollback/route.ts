import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import type { ProductData, RichTextBlock, SiteSettingsData, TestimonialData } from "@/lib/content/types";
import { getDb } from "@/lib/db";
import {
  contentRevisions,
  faqItems,
  pageSections,
  products,
  promotions,
  siteSettings,
  testimonials,
} from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [rev] = await db
    .select()
    .from(contentRevisions)
    .where(eq(contentRevisions.id, id))
    .limit(1);

  if (!rev) return jsonError("Revision not found.", 404);

  const now = new Date();
  const snap = rev.snapshot;

  try {
    await db.transaction(async (tx) => {
      if (rev.entityType === "product") {
        const [cur] = await tx.select().from(products).where(eq(products.id, rev.entityId)).limit(1);
        if (!cur) throw new Error("Product not found.");
        const nextVer = cur.version + 1;
        await tx
          .update(products)
          .set({
            draftData: snap.data as ProductData,
            categoryId: (snap.categoryId as string) || cur.categoryId,
            version: nextVer,
            updatedAt: now,
          })
          .where(eq(products.id, cur.id));
        await recordRevision(tx, {
          entityType: "product",
          entityId: cur.id,
          action: "rollback_draft",
          version: nextVer,
          snapshot: snap,
          summary: `Restored draft from revision v${rev.version}`,
        });
      } else if (rev.entityType === "page_section") {
        const [cur] = await tx.select().from(pageSections).where(eq(pageSections.id, rev.entityId)).limit(1);
        if (!cur) throw new Error("Section not found.");
        const nextVer = cur.version + 1;
        await tx
          .update(pageSections)
          .set({
            draftVisible:
              typeof snap.draftVisible === "boolean" ? snap.draftVisible : cur.draftVisible,
            draftData: (snap.draftData as Record<string, unknown>) ?? cur.draftData,
            version: nextVer,
            updatedAt: now,
          })
          .where(eq(pageSections.id, cur.id));
        await recordRevision(tx, {
          entityType: "page_section",
          entityId: cur.id,
          action: "rollback_draft",
          version: nextVer,
          snapshot: snap,
          summary: `Restored section draft from v${rev.version}`,
        });
      } else if (rev.entityType === "promotion") {
        const [cur] = await tx.select().from(promotions).where(eq(promotions.id, rev.entityId)).limit(1);
        if (!cur) throw new Error("Promotion not found.");
        const nextVer = cur.version + 1;
        await tx
          .update(promotions)
          .set({
            draftData: (snap.draftData as Record<string, unknown>) ?? cur.draftData,
            version: nextVer,
            updatedAt: now,
          })
          .where(eq(promotions.id, cur.id));
      } else if (rev.entityType === "site_settings") {
        const [cur] = await tx.select().from(siteSettings).where(eq(siteSettings.id, "global")).limit(1);
        if (!cur) throw new Error("Settings not found.");
        const nextVer = cur.version + 1;
        await tx
          .update(siteSettings)
          .set({
            draftData: snap.draftData as SiteSettingsData,
            version: nextVer,
            updatedAt: now,
          })
          .where(eq(siteSettings.id, "global"));
      } else if (rev.entityType === "testimonial") {
        const [cur] = await tx.select().from(testimonials).where(eq(testimonials.id, rev.entityId)).limit(1);
        if (!cur) throw new Error("Testimonial not found.");
        await tx
          .update(testimonials)
          .set({
            draftData: snap.data as TestimonialData,
            version: cur.version + 1,
            updatedAt: now,
          })
          .where(eq(testimonials.id, cur.id));
      } else if (rev.entityType === "faq_item") {
        const [cur] = await tx.select().from(faqItems).where(eq(faqItems.id, rev.entityId)).limit(1);
        if (!cur) throw new Error("FAQ item not found.");
        await tx
          .update(faqItems)
          .set({
            draftQuestion: (snap.question as string) || cur.draftQuestion,
            draftBlocks: (snap.blocks as RichTextBlock[]) || cur.draftBlocks,
            version: cur.version + 1,
            updatedAt: now,
          })
          .where(eq(faqItems.id, cur.id));
      } else {
        throw new Error("Rollback is not supported for this entity type.");
      }
    });

    return jsonOk({ ok: true });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Rollback failed.", 400);
  }
}
