import { createHash } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { getDb } from "./index";
import type * as schema from "./schema";
import {
  categories,
  faqGroups,
  faqItems,
  mediaAssets,
  pageSections,
  productPlacements,
  products,
  promotions,
  siteSettings,
  testimonials,
} from "./schema";
import {
  SEED_CATEGORIES,
  SEED_FIRST_ORDER_OFFER,
  SEED_NEW_ARRIVAL,
  SEED_PAGE_SECTIONS,
  SEED_PLACEMENTS,
  SEED_PRODUCTS,
  SEED_SITE_SETTINGS,
  SEED_TESTIMONIALS,
} from "./seed-data";
import { SEED_FAQ_GROUPS } from "./seed-legal";

const MIME_BY_EXT: Record<string, { mime: string; kind: "image" | "audio" | "video" }> = {
  ".jpg": { mime: "image/jpeg", kind: "image" },
  ".jpeg": { mime: "image/jpeg", kind: "image" },
  ".png": { mime: "image/png", kind: "image" },
  ".webp": { mime: "image/webp", kind: "image" },
  ".mp3": { mime: "audio/mpeg", kind: "audio" },
  ".m4a": { mime: "audio/mp4", kind: "audio" },
  ".ogg": { mime: "audio/ogg", kind: "audio" },
  ".wav": { mime: "audio/wav", kind: "audio" },
  ".mp4": { mime: "video/mp4", kind: "video" },
  ".webm": { mime: "video/webm", kind: "video" },
};

function scanStaticMediaFiles(publicRoot: string): {
  id: string;
  storageKey: string;
  url: string;
  kind: "image" | "audio" | "video";
  mimeType: string;
  sizeBytes: number;
  originalFilename: string;
}[] {
  const results: {
    id: string;
    storageKey: string;
    url: string;
    kind: "image" | "audio" | "video";
    mimeType: string;
    sizeBytes: number;
    originalFilename: string;
  }[] = [];

  const targetDirs = ["images", "Music", "Pre Loader"];

  function walk(dir: string) {
    let entries: string[] = [];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        walk(fullPath);
        continue;
      }

      const ext = path.extname(entry).toLowerCase();
      const meta = MIME_BY_EXT[ext];
      if (!meta) continue;

      const rel = path.relative(publicRoot, fullPath).split(path.sep).join("/");
      const url = `/${rel}`;
      const hash = createHash("sha256").update(rel).digest("hex").slice(0, 16);

      results.push({
        id: `media-static-${hash}`,
        storageKey: `public/${rel}`,
        url,
        kind: meta.kind,
        mimeType: meta.mime,
        sizeBytes: stat.size,
        originalFilename: entry,
      });
    }
  }

  for (const dirName of targetDirs) {
    walk(path.join(publicRoot, dirName));
  }

  return results;
}

export interface SeedResult {
  categoriesInserted: number;
  productsInserted: number;
  placementsInserted: number;
  pageSectionsInserted: number;
  promotionsInserted: number;
  testimonialsInserted: number;
  faqGroupsInserted: number;
  faqItemsInserted: number;
  settingsInserted: number;
  mediaIndexed: number;
}

/**
 * Repeatable, non-destructive initial import.
 * Uses onConflictDoNothing() by stable IDs so running multiple times
 * never duplicates rows and never overwrites later admin edits.
 */
export async function runSeed(): Promise<SeedResult> {
  const db = getDb() as unknown as NodePgDatabase<typeof schema>;
  const now = new Date();
  const result: SeedResult = {
    categoriesInserted: 0,
    productsInserted: 0,
    placementsInserted: 0,
    pageSectionsInserted: 0,
    promotionsInserted: 0,
    testimonialsInserted: 0,
    faqGroupsInserted: 0,
    faqItemsInserted: 0,
    settingsInserted: 0,
    mediaIndexed: 0,
  };

  await db.transaction(async (tx) => {
    // 1. Categories (6 real categories; "All" is derived in the UI)
    for (const cat of SEED_CATEGORIES) {
      const inserted = await tx
        .insert(categories)
        .values({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          displayOrder: cat.displayOrder,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: categories.id });
      result.categoriesInserted += inserted.length;
    }

    // 2. Master Products (11 catalogue products + Chiya Masala)
    for (const prod of SEED_PRODUCTS) {
      const inserted = await tx
        .insert(products)
        .values({
          id: prod.id,
          slug: prod.slug,
          categoryId: prod.categoryId,
          publishedCategoryId: prod.categoryId,
          status: "published",
          displayOrder: prod.displayOrder,
          draftData: prod.data,
          publishedData: prod.data,
          version: 1,
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: products.id });
      result.productsInserted += inserted.length;
    }

    // 3. Ordered product placements
    for (const pl of SEED_PLACEMENTS) {
      const inserted = await tx
        .insert(productPlacements)
        .values({
          id: pl.id,
          placementKey: pl.placementKey,
          productId: pl.productId,
          displayOrder: pl.displayOrder,
          isDraftEnabled: true,
          isPublished: true,
          draftOverrides: pl.overrides,
          publishedOverrides: pl.overrides,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: productPlacements.id });
      result.placementsInserted += inserted.length;
    }

    // 4. Promotions (shared first-order offer + new arrival campaign)
    const offerInserted = await tx
      .insert(promotions)
      .values({
        id: "first-order-offer",
        type: "shared_offer",
        linkedProductId: null,
        draftData: SEED_FIRST_ORDER_OFFER as unknown as Record<string, unknown>,
        publishedData: SEED_FIRST_ORDER_OFFER as unknown as Record<string, unknown>,
        status: "published",
        version: 1,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: promotions.id });
    result.promotionsInserted += offerInserted.length;

    const newArrivalInserted = await tx
      .insert(promotions)
      .values({
        id: "new-arrival-campaign",
        type: "new_arrival",
        linkedProductId: SEED_NEW_ARRIVAL.linkedProductId,
        draftData: SEED_NEW_ARRIVAL as unknown as Record<string, unknown>,
        publishedData: SEED_NEW_ARRIVAL as unknown as Record<string, unknown>,
        status: "published",
        version: 1,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: promotions.id });
    result.promotionsInserted += newArrivalInserted.length;

    // 5. Page sections across all 8 public routes
    for (const section of SEED_PAGE_SECTIONS) {
      const inserted = await tx
        .insert(pageSections)
        .values({
          id: section.id,
          pageRoute: section.pageRoute,
          sectionKey: section.sectionKey,
          label: section.label,
          displayOrder: section.displayOrder,
          draftVisible: section.visible,
          publishedVisible: section.visible,
          draftData: section.data,
          publishedData: section.data,
          status: "published",
          version: 1,
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: pageSections.id });
      result.pageSectionsInserted += inserted.length;
    }

    // 6. Testimonials (4 carousel + 1 featured)
    for (const test of SEED_TESTIMONIALS) {
      const inserted = await tx
        .insert(testimonials)
        .values({
          id: test.id,
          isFeatured: test.isFeatured,
          displayOrder: test.displayOrder,
          status: "published",
          draftData: test.data,
          publishedData: test.data,
          version: 1,
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: testimonials.id });
      result.testimonialsInserted += inserted.length;
    }

    // 7. FAQ Groups and Items (5 groups, 22 items)
    for (const group of SEED_FAQ_GROUPS) {
      const insertedGroup = await tx
        .insert(faqGroups)
        .values({
          id: group.id,
          slug: group.slug,
          displayOrder: group.displayOrder,
          status: "published",
          draftTitle: group.title,
          publishedTitle: group.title,
          version: 1,
          publishedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: faqGroups.id });
      result.faqGroupsInserted += insertedGroup.length;

      for (const item of group.items) {
        const insertedItem = await tx
          .insert(faqItems)
          .values({
            id: item.id,
            groupId: group.id,
            displayOrder: item.displayOrder,
            status: "published",
            draftQuestion: item.question,
            draftBlocks: item.blocks,
            publishedQuestion: item.question,
            publishedBlocks: item.blocks,
            version: 1,
            publishedAt: now,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoNothing()
          .returning({ id: faqItems.id });
        result.faqItemsInserted += insertedItem.length;
      }
    }

    // 8. Global site settings
    const settingsInserted = await tx
      .insert(siteSettings)
      .values({
        id: "global",
        draftData: SEED_SITE_SETTINGS,
        publishedData: SEED_SITE_SETTINGS,
        version: 1,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: siteSettings.id });
    result.settingsInserted += settingsInserted.length;

    // 9. Index existing public/ static media files (including untracked product photos)
    const staticFiles = scanStaticMediaFiles(path.resolve(process.cwd(), "public"));
    for (const file of staticFiles) {
      const inserted = await tx
        .insert(mediaAssets)
        .values({
          id: file.id,
          storageKey: file.storageKey,
          url: file.url,
          storageProvider: "static_public",
          kind: file.kind,
          mimeType: file.mimeType,
          sizeBytes: file.sizeBytes,
          width: null,
          height: null,
          altText: path.parse(file.originalFilename).name,
          focalPointX: 0.5,
          focalPointY: 0.5,
          originalFilename: file.originalFilename,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: mediaAssets.id });
      result.mediaIndexed += inserted.length;
    }
  });

  return result;
}
