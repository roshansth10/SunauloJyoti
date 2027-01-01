import "server-only";
import { getDb } from "@/lib/db";
import {
  pageSections,
  productPlacements,
  products,
  promotions,
  siteSettings,
  testimonials,
} from "@/lib/db/schema";
import type { MediaUsageRef } from "@/lib/content/types";

function objectContainsUrl(value: unknown, targetUrl: string): boolean {
  if (!value) return false;
  if (typeof value === "string") {
    return value === targetUrl || value.includes(targetUrl);
  }
  if (Array.isArray(value)) {
    return value.some((item) => objectContainsUrl(item, targetUrl));
  }
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((v) =>
      objectContainsUrl(v, targetUrl)
    );
  }
  return false;
}

export async function findMediaUsage(targetUrl: string): Promise<MediaUsageRef[]> {
  const db = getDb();
  const refs: MediaUsageRef[] = [];

  const [allProducts, allPlacements, allSections, allPromos, allTestimonials, allSettings] =
    await Promise.all([
      db.select().from(products),
      db.select().from(productPlacements),
      db.select().from(pageSections),
      db.select().from(promotions),
      db.select().from(testimonials),
      db.select().from(siteSettings),
    ]);

  for (const p of allProducts) {
    if (p.draftData?.imageUrl === targetUrl || p.publishedData?.imageUrl === targetUrl) {
      refs.push({
        entityType: "product",
        entityId: p.id,
        label: p.draftData?.title || p.slug,
        field: "imageUrl",
      });
    }
  }

  for (const pl of allPlacements) {
    if (
      pl.draftOverrides?.overrideImageUrl === targetUrl ||
      pl.publishedOverrides?.overrideImageUrl === targetUrl
    ) {
      refs.push({
        entityType: "placement",
        entityId: pl.id,
        label: `${pl.placementKey} (${pl.productId})`,
        field: "overrideImageUrl",
      });
    }
  }

  for (const s of allSections) {
    if (objectContainsUrl(s.draftData, targetUrl) || objectContainsUrl(s.publishedData, targetUrl)) {
      refs.push({
        entityType: "page_section",
        entityId: s.id,
        label: `${s.pageRoute}: ${s.label}`,
        field: "section media",
      });
    }
  }

  for (const pr of allPromos) {
    if (objectContainsUrl(pr.draftData, targetUrl) || objectContainsUrl(pr.publishedData, targetUrl)) {
      refs.push({
        entityType: "promotion",
        entityId: pr.id,
        label: pr.id,
        field: "promotion media",
      });
    }
  }

  for (const t of allTestimonials) {
    if (t.draftData?.avatarUrl === targetUrl || t.publishedData?.avatarUrl === targetUrl) {
      refs.push({
        entityType: "testimonial",
        entityId: t.id,
        label: t.draftData?.name || t.id,
        field: "avatarUrl",
      });
    }
  }

  for (const st of allSettings) {
    if (objectContainsUrl(st.draftData, targetUrl) || objectContainsUrl(st.publishedData, targetUrl)) {
      refs.push({
        entityType: "site_settings",
        entityId: st.id,
        label: "Global Settings",
        field: "settings media / SEO",
      });
    }
  }

  return refs;
}
