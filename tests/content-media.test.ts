import sharp from "sharp";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  isSafeHref,
  isSafeMediaUrl,
  isValidGoogleMapsEmbedUrl,
} from "@/lib/content/links";
import { validateUploadedMedia } from "@/lib/media/validate";
import { findMediaUsage } from "@/lib/media/usage";
import { resolveProductsPage } from "@/lib/data/resolvers";
import { closeDb, getDb, resetDbForTest } from "@/lib/db";
import { runMigrations } from "@/lib/db/migrate";
import { runSeed } from "@/lib/db/seed";
import { products } from "@/lib/db/schema";

describe("Content validation, draft isolation, and media safety", () => {
  beforeAll(async () => {
    await resetDbForTest("pglite://memory");
    await runMigrations();
    await runSeed();
  });

  afterAll(async () => {
    await closeDb();
  });

  it("normalizes WhatsApp links and safely encodes Nepali Unicode", () => {
    const url = buildWhatsAppUrl("+977 9869246570", "नमस्ते म Special मसला चाहन्छु");
    expect(url.startsWith("https://wa.me/9779869246570?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1])).toBe("नमस्ते म Special मसला चाहन्छु");

    const local10 = buildWhatsAppUrl("9869246570", "Order");
    expect(local10).toBe("https://wa.me/9779869246570?text=Order");
  });

  it("restricts links, media URLs, and Google Maps embeds safely", () => {
    expect(isSafeHref("/products")).toBe(true);
    expect(isSafeHref("https://jyotifoodproduct.com.np")).toBe(true);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHref("//evil.com")).toBe(false);

    expect(isSafeMediaUrl("/images/logo.png")).toBe(true);
    expect(isSafeMediaUrl("https://abc123.public.blob.vercel-storage.com/uploads/image/x.webp")).toBe(true);
    expect(isSafeMediaUrl("https://evil.example.com/photo.jpg")).toBe(false);
    expect(isSafeMediaUrl("/images/../secret")).toBe(false);

    expect(
      isValidGoogleMapsEmbedUrl("https://www.google.com/maps/embed?pb=!1m14!1m8")
    ).toBe(true);
    expect(isValidGoogleMapsEmbedUrl("https://evil.example.com/maps/embed")).toBe(false);
    expect(isValidGoogleMapsEmbedUrl("javascript:alert(1)")).toBe(false);
  });

  it("validates uploaded media by magic bytes & dimensions and blocks SVG/HTML/spoofed files", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const svgRes = await validateUploadedMedia(svg, "image");
    expect(svgRes.ok).toBe(false);

    const html = Buffer.from("<!doctype html><html><body>x</body></html>");
    expect((await validateUploadedMedia(html, "image")).ok).toBe(false);

    const fakeJpg = Buffer.from("not-really-a-jpeg-file-at-all");
    expect((await validateUploadedMedia(fakeJpg, "image")).ok).toBe(false);

    const realPng = await sharp({
      create: { width: 200, height: 200, channels: 3, background: { r: 232, g: 137, b: 12 } },
    })
      .png()
      .toBuffer();

    const validRes = await validateUploadedMedia(realPng, "image");
    expect(validRes.ok).toBe(true);
    if (validRes.ok) {
      expect(validRes.data.mimeType).toBe("image/png");
      expect(validRes.data.width).toBe(200);
      expect(validRes.data.height).toBe(200);
    }
  });

  it("keeps draft edits private and hides unpublished/archived products everywhere", async () => {
    const db = getDb();

    // Edit draft description without publishing
    const [orig] = await db.select().from(products).where(eq(products.id, "turmeric-powder"));
    await db
      .update(products)
      .set({
        draftData: { ...orig.draftData, title: "Draft-Only Turmeric" },
      })
      .where(eq(products.id, "turmeric-powder"));

    const pubView = await resolveProductsPage("published");
    const draftView = await resolveProductsPage("draft");

    expect(pubView.catalogueProducts.find((p) => p.id === "turmeric-powder")?.title).toBe(
      "Turmeric powder"
    );
    expect(draftView.catalogueProducts.find((p) => p.id === "turmeric-powder")?.title).toBe(
      "Draft-Only Turmeric"
    );

    // Unpublish turmeric-powder -> must disappear from catalogue, featured, AND bestsellers
    await db.update(products).set({ status: "draft" }).where(eq(products.id, "turmeric-powder"));
    const afterUnpub = await resolveProductsPage("published");
    expect(afterUnpub.catalogueProducts.some((p) => p.id === "turmeric-powder")).toBe(false);
    expect(afterUnpub.featuredItems.some((p) => p.id === "turmeric-powder")).toBe(false);
    expect(afterUnpub.bestsellers.some((p) => p.id === "turmeric-powder")).toBe(false);

    // Restore published status
    await db.update(products).set({ status: "published" }).where(eq(products.id, "turmeric-powder"));
  });

  it("detects media assets in use across products and settings", async () => {
    const usage = await findMediaUsage("/images/Product Img/Mix Masala.png");
    expect(usage.length).toBeGreaterThan(0);

    const unused = await findMediaUsage("/images/does-not-exist-anywhere.png");
    expect(unused).toHaveLength(0);
  });
});
