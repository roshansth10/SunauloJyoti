import { desc } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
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
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const [allProducts, allSections, allPromos, allTestimonials, allFaqs, allSettings, recent] =
    await Promise.all([
      db.select().from(products),
      db.select().from(pageSections),
      db.select().from(promotions),
      db.select().from(testimonials),
      db.select().from(faqItems),
      db.select().from(siteSettings),
      db.select().from(contentRevisions).orderBy(desc(contentRevisions.createdAt)).limit(12),
    ]);

  const publishedProducts = allProducts.filter((p) => p.status === "published").length;
  const draftProducts = allProducts.filter((p) => p.status === "draft").length;
  const archivedProducts = allProducts.filter((p) => p.status === "archived").length;

  const productsWithUnpublishedChanges = allProducts.filter(
    (p) =>
      p.status === "published" &&
      JSON.stringify(p.draftData) !== JSON.stringify(p.publishedData)
  ).length;

  const sectionsWithDraftChanges = allSections.filter(
    (s) =>
      s.status === "draft" ||
      s.draftVisible !== s.publishedVisible ||
      JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData)
  ).length;

  const promosWithDraftChanges = allPromos.filter(
    (pr) =>
      pr.status === "draft" ||
      JSON.stringify(pr.draftData) !== JSON.stringify(pr.publishedData)
  ).length;

  const globalSettings = allSettings.find((s) => s.id === "global");
  const settingsHasChanges = globalSettings
    ? JSON.stringify(globalSettings.draftData) !== JSON.stringify(globalSettings.publishedData)
    : false;

  const notices: string[] = [];
  if (globalSettings?.draftData?.copyrightText?.includes("Jyoti LLC")) {
    notices.push(
      'Footer copyright currently reads "Jyoti LLC". Please verify in Settings whether you want to update it to "Jyoti Food Product".'
    );
  }

  return jsonOk({
    counts: {
      totalProducts: allProducts.length,
      publishedProducts,
      draftProducts,
      archivedProducts,
      unpublishedDraftEdits:
        draftProducts +
        productsWithUnpublishedChanges +
        sectionsWithDraftChanges +
        promosWithDraftChanges +
        (settingsHasChanges ? 1 : 0),
      testimonialsCount: allTestimonials.filter((t) => t.status !== "archived").length,
      faqItemsCount: allFaqs.filter((f) => f.status !== "archived").length,
    },
    recentRevisions: recent.map((r) => ({
      id: r.id,
      entityType: r.entityType,
      entityId: r.entityId,
      action: r.action,
      version: r.version,
      summary: r.summary,
      createdAt: r.createdAt.toISOString(),
    })),
    notices,
  });
}
