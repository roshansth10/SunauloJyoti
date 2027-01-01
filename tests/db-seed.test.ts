import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDb, resetDbForTest } from "@/lib/db";
import { runMigrations } from "@/lib/db/migrate";
import { runSeed } from "@/lib/db/seed";
import {
  categories,
  faqGroups,
  faqItems,
  pageSections,
  productPlacements,
  products,
  promotions,
  siteSettings,
  testimonials,
} from "@/lib/db/schema";

describe("Database migrations and repeatable seed", () => {
  beforeAll(async () => {
    await resetDbForTest("pglite://memory");
    await runMigrations();
  });

  afterAll(async () => {
    await closeDb();
  });

  it("imports all existing website content faithfully on first run", async () => {
    const first = await runSeed();
    expect(first.categoriesInserted).toBe(6);
    expect(first.productsInserted).toBe(12); // 11 catalogue + Chiya Masala
    expect(first.faqGroupsInserted).toBe(5);
    expect(first.faqItemsInserted).toBe(22);
    expect(first.testimonialsInserted).toBe(5); // 4 carousel + 1 featured
    expect(first.promotionsInserted).toBe(2);
    expect(first.settingsInserted).toBe(1);

    const db = await resetDbForTest("pglite://memory").catch(() => null);
    void db;
  });

  it("preserves exact Pink Salt vs Sidhey Noon filenames and keeps Chiya Masala out of catalogue", async () => {
    await resetDbForTest("pglite://memory");
    await runMigrations();
    await runSeed();
    const { getDb } = await import("@/lib/db");
    const db = getDb();

    const [pinkSalt] = await db.select().from(products).where(eq(products.id, "pink-salt"));
    const [sidheyNoon] = await db.select().from(products).where(eq(products.id, "sidhey-noon"));
    expect(pinkSalt.draftData.imageUrl).toBe("/images/Product Img/Sidhey Nun.jpg");
    expect(sidheyNoon.draftData.imageUrl).toBe("/images/Product Img/Sidhey noon.jpg");

    const catalogueRows = await db
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.placementKey, "catalogue"));
    expect(catalogueRows).toHaveLength(11);
    expect(catalogueRows.some((r) => r.productId === "chiya-masala")).toBe(false);

    const homeFeatured = await db
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.placementKey, "home_featured"));
    expect(homeFeatured.some((r) => r.productId === "chiya-masala")).toBe(true);

    const bestsellers = await db
      .select()
      .from(productPlacements)
      .where(eq(productPlacements.placementKey, "products_bestsellers"));
    expect(bestsellers).toHaveLength(5);

    const [settingsRow] = await db.select().from(siteSettings).where(eq(siteSettings.id, "global"));
    expect(settingsRow.publishedData?.whatsappDigits).toBe("9779869246570");
    expect(settingsRow.publishedData?.email).toBe("jyotifoodproduct2083@gmail.com");
    expect(settingsRow.publishedData?.copyrightText).toBe("© 2026 Jyoti LLC. All rights reserved.");
  });

  it("never duplicates rows or overwrites admin edits when seeded a second time", async () => {
    const { getDb } = await import("@/lib/db");
    const db = getDb();

    // Simulate an admin editing a product title before re-running seed
    const [orig] = await db.select().from(products).where(eq(products.id, "mix-masala"));
    await db
      .update(products)
      .set({ draftData: { ...orig.draftData, title: "Admin Edited Mix Masala" } })
      .where(eq(products.id, "mix-masala"));

    const second = await runSeed();
    expect(second.categoriesInserted).toBe(0);
    expect(second.productsInserted).toBe(0);
    expect(second.placementsInserted).toBe(0);
    expect(second.pageSectionsInserted).toBe(0);
    expect(second.promotionsInserted).toBe(0);
    expect(second.testimonialsInserted).toBe(0);
    expect(second.faqGroupsInserted).toBe(0);
    expect(second.faqItemsInserted).toBe(0);
    expect(second.settingsInserted).toBe(0);

    const [after] = await db.select().from(products).where(eq(products.id, "mix-masala"));
    expect(after.draftData.title).toBe("Admin Edited Mix Masala");

    // Verify counts unchanged
    expect(await db.select().from(categories)).toHaveLength(6);
    expect(await db.select().from(products)).toHaveLength(12);
    expect(await db.select().from(promotions)).toHaveLength(2);
    expect(await db.select().from(testimonials)).toHaveLength(5);
    expect(await db.select().from(faqGroups)).toHaveLength(5);
    expect(await db.select().from(faqItems)).toHaveLength(22);
    expect((await db.select().from(pageSections)).length).toBeGreaterThanOrEqual(20);
  });
});
