import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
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
import {
  buildWhatsAppUrl,
  getDefaultOrderMessage,
  isSafeHref,
  resolveSafeHrefOrFallback,
} from "@/lib/content/links";
import {
  SEED_FIRST_ORDER_OFFER,
  SEED_NEW_ARRIVAL,
  SEED_SITE_SETTINGS,
} from "@/lib/db/seed-data";
import type {
  AboutHeroData,
  CategorySummary,
  ContactBannerData,
  ContactFormData,
  ContactMapData,
  HelpFaqHeaderData,
  HelpFaqSupportData,
  HomeHeroData,
  LegalDocumentData,
  LifestyleData,
  MissionVisionData,
  NewArrivalData,
  OurPromiseData,
  PaymentPartnersData,
  PlacementKey,
  PlacementOverride,
  ProductData,
  ProductionProcessData,
  PublicAboutPageData,
  PublicContactPageData,
  PublicHelpFaqPageData,
  PublicHomePageData,
  PublicLegalPageData,
  PublicProductsPageData,
  PublicTestimonialsPageData,
  ResolvedFaqGroup,
  ResolvedProduct,
  ResolvedTestimonial,
  SectionHeadingData,
  SharedOfferData,
  SiteSettingsData,
  TestimonialsCarouselData,
  TestimonialsCtaData,
  TestimonialsFeaturedData,
  TestimonialsHeroData,
  WhyChooseData,
} from "@/lib/content/types";

type Mode = "published" | "draft";

function resolveProductCta(
  data: ProductData,
  overrides: PlacementOverride | null | undefined,
  whatsappDigits: string
): { label: string; href: string; isExternal: boolean } {
  const label = overrides?.overrideCtaLabel || data.ctaLabel || "Order Now";
  if (overrides?.overrideCtaHref && isSafeHref(overrides.overrideCtaHref)) {
    const href = overrides.overrideCtaHref.trim();
    return {
      label,
      href,
      isExternal: href.startsWith("https://") || href.startsWith("http://"),
    };
  }

  if (data.ctaMode === "internal") {
    const href = resolveSafeHrefOrFallback(data.ctaHref, "/products");
    return { label, href, isExternal: false };
  }

  if (data.ctaMode === "custom" && data.ctaHref && isSafeHref(data.ctaHref)) {
    const href = data.ctaHref.trim();
    return {
      label,
      href,
      isExternal: href.startsWith("https://") || href.startsWith("http://"),
    };
  }

  const message =
    data.whatsappMessage?.trim() || getDefaultOrderMessage(overrides?.overrideTitle || data.title);
  return {
    label,
    href: buildWhatsAppUrl(whatsappDigits, message),
    isExternal: true,
  };
}

function hasAnyOverride(ov: PlacementOverride | null | undefined): boolean {
  if (!ov) return false;
  return Boolean(
    ov.overrideTitle ||
      ov.overrideDescription ||
      ov.overrideImageUrl ||
      ov.overrideAltText ||
      ov.overrideCtaLabel ||
      ov.overrideCtaHref
  );
}

export async function loadSettings(mode: Mode): Promise<SiteSettingsData> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "global"))
    .limit(1);

  if (!row) {
    throw new Error("Site settings not seeded. Run npm run db:migrate && npm run db:seed.");
  }

  const data = mode === "published" ? row.publishedData : row.draftData;
  if (!data) {
    throw new Error("Published site settings are unavailable.");
  }
  return {
    ...SEED_SITE_SETTINGS,
    ...data,
    seoByRoute: {
      ...SEED_SITE_SETTINGS.seoByRoute,
      ...(data.seoByRoute ?? {}),
    },
  };
}

async function loadPlacements(
  mode: Mode,
  keys: PlacementKey[],
  whatsappDigits: string
): Promise<Record<PlacementKey, ResolvedProduct[]>> {
  const db = getDb();
  const [allCats, allProducts, allPlacements] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.displayOrder)),
    db.select().from(products).orderBy(asc(products.displayOrder)),
    db.select().from(productPlacements).orderBy(asc(productPlacements.displayOrder)),
  ]);

  const catMap = new Map(allCats.map((c) => [c.id, c]));
  const prodMap = new Map(allProducts.map((p) => [p.id, p]));

  const out: Record<PlacementKey, ResolvedProduct[]> = {
    catalogue: [],
    home_signature: [],
    home_featured: [],
    products_featured: [],
    products_bestsellers: [],
  };

  for (const key of keys) {
    const items: ResolvedProduct[] = [];
    for (const pl of allPlacements) {
      if (pl.placementKey !== key) continue;

      const enabled = mode === "published" ? pl.isPublished : pl.isDraftEnabled;
      if (!enabled) continue;

      const product = prodMap.get(pl.productId);
      if (!product) continue;

      if (mode === "published") {
        // Strictly exclude draft/archived/unpublished products everywhere
        if (product.status !== "published" || !product.publishedData) continue;
      } else {
        if (product.status === "archived") continue;
      }

      const base = mode === "published" ? product.publishedData! : product.draftData;
      const catId =
        mode === "published"
          ? product.publishedCategoryId || product.categoryId
          : product.categoryId;
      const category = catMap.get(catId);
      const ov = mode === "published" ? pl.publishedOverrides : pl.draftOverrides;

      const title = ov?.overrideTitle || base.title;
      const cta = resolveProductCta(base, ov, whatsappDigits);

      items.push({
        id: product.id,
        slug: product.slug,
        categoryId: catId,
        categoryName: category?.name ?? "Uncategorized",
        title,
        shortDescription: ov?.overrideDescription ?? base.shortDescription,
        longDescription: base.longDescription || "",
        imageUrl: ov?.overrideImageUrl || base.imageUrl,
        altText: ov?.overrideAltText || base.altText || title,
        ctaLabel: cta.label,
        ctaHref: cta.href,
        ctaIsExternal: cta.isExternal,
        displayOrder: pl.displayOrder,
        hasOverrides: hasAnyOverride(ov),
        overrides: ov ?? null,
      });
    }
    out[key] = items;
  }

  return out;
}

async function loadSections(mode: Mode, route: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(pageSections)
    .where(eq(pageSections.pageRoute, route))
    .orderBy(asc(pageSections.displayOrder));

  const map = new Map<string, { visible: boolean; data: Record<string, unknown> }>();
  for (const r of rows) {
    if (mode === "published") {
      if (!r.publishedData) {
        map.set(r.sectionKey, { visible: false, data: {} });
      } else {
        map.set(r.sectionKey, { visible: r.publishedVisible, data: r.publishedData });
      }
    } else {
      map.set(r.sectionKey, { visible: r.draftVisible, data: r.draftData });
    }
  }
  return map;
}

async function loadPromotion<T>(mode: Mode, id: string, fallback: T): Promise<T> {
  const db = getDb();
  const [row] = await db.select().from(promotions).where(eq(promotions.id, id)).limit(1);
  if (!row) return fallback;
  const val = mode === "published" ? row.publishedData : row.draftData;
  return (val as T | null) ?? fallback;
}

export async function resolveHomePage(mode: Mode): Promise<PublicHomePageData> {
  const settings = await loadSettings(mode);
  const [sections, placements, offer] = await Promise.all([
    loadSections(mode, "home"),
    loadPlacements(mode, ["home_signature", "home_featured"], settings.whatsappDigits),
    loadPromotion<SharedOfferData>(mode, "first-order-offer", SEED_FIRST_ORDER_OFFER),
  ]);

  const hero = sections.get("hero");
  const sig = sections.get("signature");
  const feat = sections.get("featured_products");
  const promo = sections.get("promo");
  const why = sections.get("why_choose_us");
  const life = sections.get("lifestyle");
  const pay = sections.get("payment_partners");

  const sectionOrder = Array.from(sections.keys());

  return {
    sectionOrder,
    heroVisible: hero?.visible ?? false,
    hero: (hero?.data ?? {}) as unknown as HomeHeroData,
    signatureVisible: sig?.visible ?? false,
    signatureHeading: (sig?.data ?? { title: "Signature Masala Collection" }) as unknown as SectionHeadingData,
    signatureItems: placements.home_signature,
    featuredVisible: feat?.visible ?? false,
    featuredHeading: (feat?.data ?? { title: "Products You Will Love" }) as unknown as SectionHeadingData,
    featuredItems: placements.home_featured,
    promoVisible: promo?.visible ?? false,
    offer,
    whyChooseVisible: why?.visible ?? false,
    whyChoose: (why?.data ?? { title: "", description: "", features: [] }) as unknown as WhyChooseData,
    lifestyleVisible: life?.visible ?? false,
    lifestyle: (life?.data ?? { imageUrl: "", imageAlt: "" }) as unknown as LifestyleData,
    paymentPartnersVisible: pay?.visible ?? false,
    paymentPartners: (pay?.data ?? { heading: "", partners: [] }) as unknown as PaymentPartnersData,
    settings,
  };
}

export async function resolveProductsPage(mode: Mode): Promise<PublicProductsPageData> {
  const settings = await loadSettings(mode);
  const db = getDb();
  const [sections, placements, offer, newArrival, catRows] = await Promise.all([
    loadSections(mode, "products"),
    loadPlacements(
      mode,
      ["catalogue", "products_featured", "products_bestsellers"],
      settings.whatsappDigits
    ),
    loadPromotion<SharedOfferData>(mode, "first-order-offer", SEED_FIRST_ORDER_OFFER),
    loadPromotion<NewArrivalData>(mode, "new-arrival-campaign", SEED_NEW_ARRIVAL),
    db.select().from(categories).orderBy(asc(categories.displayOrder)),
  ]);

  const promo = sections.get("promo");
  const catSec = sections.get("categories");
  const featSec = sections.get("featured");
  const naSec = sections.get("new_arrival");
  const bsSec = sections.get("bestsellers");

  const activeCategoryIds = new Set(placements.catalogue.map((p) => p.categoryId));
  const categoryList: CategorySummary[] = catRows
    .filter((c) => mode === "draft" || activeCategoryIds.has(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      displayOrder: c.displayOrder,
    }));

  const sectionOrder = Array.from(sections.keys());

  return {
    sectionOrder,
    promoVisible: promo?.visible ?? false,
    offer,
    categoriesVisible: catSec?.visible ?? false,
    categoriesHeading: (catSec?.data ?? { title: "Product Categories" }) as unknown as SectionHeadingData,
    categories: categoryList,
    catalogueProducts: placements.catalogue,
    featuredVisible: featSec?.visible ?? false,
    featuredHeading: (featSec?.data ?? { title: "Featured Product" }) as unknown as SectionHeadingData,
    featuredItems: placements.products_featured,
    newArrivalVisible: naSec?.visible ?? false,
    newArrival,
    bestsellersVisible: bsSec?.visible ?? false,
    bestsellersHeading: (bsSec?.data ?? { title: "Bestselling Product" }) as unknown as SectionHeadingData,
    bestsellers: placements.products_bestsellers,
    settings,
  };
}

export async function resolveAboutPage(mode: Mode): Promise<PublicAboutPageData> {
  const sections = await loadSections(mode, "about");
  const hero = sections.get("hero");
  const process = sections.get("process");
  const mv = sections.get("mission_vision");
  const promise = sections.get("promise");

  const sectionOrder = Array.from(sections.keys());

  return {
    sectionOrder,
    heroVisible: hero?.visible ?? false,
    hero: (hero?.data ?? {}) as unknown as AboutHeroData,
    processVisible: process?.visible ?? false,
    process: (process?.data ?? { heading: "", subtitle: "", endBadgeLabel: "HOME", steps: [] }) as unknown as ProductionProcessData,
    missionVisionVisible: mv?.visible ?? false,
    missionVision: (mv?.data ?? {}) as unknown as MissionVisionData,
    promiseVisible: promise?.visible ?? false,
    promise: (promise?.data ?? { heading: "", imageUrl: "", imageAlt: "", paragraphs: [] }) as unknown as OurPromiseData,
  };
}

export async function resolveTestimonialsPage(mode: Mode): Promise<PublicTestimonialsPageData> {
  const db = getDb();
  const [sections, rows] = await Promise.all([
    loadSections(mode, "testimonials"),
    db.select().from(testimonials).orderBy(asc(testimonials.displayOrder)),
  ]);

  const list: ResolvedTestimonial[] = [];
  let featured: ResolvedTestimonial | null = null;

  for (const r of rows) {
    if (mode === "published") {
      if (r.status !== "published" || !r.publishedData) continue;
    } else {
      if (r.status === "archived") continue;
    }
    const data = mode === "published" ? r.publishedData! : r.draftData;
    const item: ResolvedTestimonial = {
      id: r.id,
      isFeatured: r.isFeatured,
      displayOrder: r.displayOrder,
      ...data,
    };
    if (r.isFeatured) {
      if (!featured) featured = item;
    } else {
      list.push(item);
    }
  }

  const hero = sections.get("hero");
  const carousel = sections.get("carousel");
  const featSec = sections.get("featured");
  const cta = sections.get("cta");

  const sectionOrder = Array.from(sections.keys());

  return {
    sectionOrder,
    heroVisible: hero?.visible ?? false,
    hero: (hero?.data ?? {}) as unknown as TestimonialsHeroData,
    carouselVisible: carousel?.visible ?? false,
    carouselHeading: (carousel?.data ?? { heading: "What Our Clients Say About Us" }) as unknown as TestimonialsCarouselData,
    testimonials: list,
    featuredVisible: (featSec?.visible ?? false) && featured !== null,
    featuredMeta: (featSec?.data ?? {}) as unknown as TestimonialsFeaturedData,
    featuredTestimonial: featured,
    ctaVisible: cta?.visible ?? false,
    cta: (cta?.data ?? {}) as unknown as TestimonialsCtaData,
  };
}

export async function resolveContactPage(mode: Mode): Promise<PublicContactPageData> {
  const [settings, sections] = await Promise.all([
    loadSettings(mode),
    loadSections(mode, "contact"),
  ]);

  const banner = sections.get("banner");
  const form = sections.get("form");
  const map = sections.get("map");

  return {
    bannerVisible: banner?.visible ?? false,
    banner: (banner?.data ?? {}) as unknown as ContactBannerData,
    formVisible: form?.visible ?? false,
    form: (form?.data ?? {}) as unknown as ContactFormData,
    mapVisible: map?.visible ?? false,
    map: (map?.data ?? {}) as unknown as ContactMapData,
    settings,
  };
}

export async function resolveHelpFaqPage(mode: Mode): Promise<PublicHelpFaqPageData> {
  const db = getDb();
  const [settings, sections, groupRows, itemRows] = await Promise.all([
    loadSettings(mode),
    loadSections(mode, "help-faq"),
    db.select().from(faqGroups).orderBy(asc(faqGroups.displayOrder)),
    db.select().from(faqItems).orderBy(asc(faqItems.displayOrder)),
  ]);

  const itemsByGroup = new Map<string, ResolvedFaqGroup["items"]>();
  for (const item of itemRows) {
    if (mode === "published") {
      if (item.status !== "published" || !item.publishedQuestion || !item.publishedBlocks) {
        continue;
      }
    } else if (item.status === "archived") {
      continue;
    }
    const list = itemsByGroup.get(item.groupId) ?? [];
    list.push({
      id: item.id,
      question: mode === "published" ? item.publishedQuestion! : item.draftQuestion,
      blocks: mode === "published" ? item.publishedBlocks! : item.draftBlocks,
      displayOrder: item.displayOrder,
    });
    itemsByGroup.set(item.groupId, list);
  }

  const groups: ResolvedFaqGroup[] = [];
  for (const g of groupRows) {
    if (mode === "published") {
      if (g.status !== "published" || !g.publishedTitle) continue;
    } else if (g.status === "archived") {
      continue;
    }
    const items = itemsByGroup.get(g.id) ?? [];
    if (mode === "published" && items.length === 0) continue;
    groups.push({
      id: g.id,
      slug: g.slug,
      title: mode === "published" ? g.publishedTitle! : g.draftTitle,
      displayOrder: g.displayOrder,
      items,
    });
  }

  const header = sections.get("header");
  const support = sections.get("support");

  return {
    headerVisible: header?.visible ?? false,
    header: (header?.data ?? {}) as unknown as HelpFaqHeaderData,
    groups,
    supportVisible: support?.visible ?? false,
    support: (support?.data ?? {}) as unknown as HelpFaqSupportData,
    settings,
  };
}

export async function resolveLegalPage(
  mode: Mode,
  route: "privacy-policy" | "terms-and-conditions"
): Promise<PublicLegalPageData> {
  const [settings, sections] = await Promise.all([
    loadSettings(mode),
    loadSections(mode, route),
  ]);

  const doc = sections.get("document");
  return {
    documentVisible: doc?.visible ?? false,
    document: (doc?.data ?? {
      badge: "",
      title: "",
      effectiveDate: "",
      lastUpdated: "",
      introBlocks: [],
      tocTitle: "Table of Contents",
      whatsappMessage: "",
      sections: [],
    }) as unknown as LegalDocumentData,
    settings,
  };
}
