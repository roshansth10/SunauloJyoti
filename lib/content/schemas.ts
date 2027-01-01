import { z } from "zod";
import {
  isSafeHref,
  isSafeMediaUrl,
  isValidGoogleMapsEmbedUrl,
} from "./links";

export const safeHrefSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isSafeHref(v), {
    message: "Link must start with /, #, https://, http://, mailto:, or tel:.",
  });

export const requiredSafeHrefSchema = z
  .string()
  .trim()
  .min(1, "Link is required.")
  .max(500)
  .refine(isSafeHref, {
    message: "Link must start with /, #, https://, http://, mailto:, or tel:.",
  });

export const safeMediaUrlSchema = z
  .string()
  .trim()
  .min(1, "Image or media path is required.")
  .max(1000)
  .refine(isSafeMediaUrl, {
    message: "Media must be a local / path or an approved Vercel Blob HTTPS URL.",
  });

export const optionalSafeMediaUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .nullable()
  .optional()
  .refine((v) => !v || isSafeMediaUrl(v), {
    message: "Media must be a local / path or an approved Vercel Blob HTTPS URL.",
  });

export const googleMapsEmbedSchema = z
  .string()
  .trim()
  .min(1, "Google Maps embed URL is required.")
  .max(1500)
  .refine(isValidGoogleMapsEmbedUrl, {
    message: "Only trusted https://www.google.com/maps/embed URLs are allowed.",
  });

export const textRunSchema = z.object({
  text: z.string().max(4000),
  bold: z.boolean().optional(),
  href: safeHrefSchema.optional(),
  external: z.boolean().optional(),
});

export const richTextBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    runs: z.array(textRunSchema).min(1).max(50),
  }),
  z.object({
    type: z.literal("subheading"),
    text: z.string().trim().min(1).max(200),
  }),
  z.object({
    type: z.literal("bullet_list"),
    items: z.array(z.array(textRunSchema).min(1).max(30)).min(1).max(50),
  }),
  z.object({
    type: z.literal("callout"),
    title: z.string().trim().max(120).optional(),
    runs: z.array(textRunSchema).min(1).max(30),
  }),
  z.object({
    type: z.literal("contact_card"),
    businessLabel: z.string().trim().max(160).optional(),
    showBusinessPrefix: z.boolean().optional(),
    showAddressPrefix: z.boolean().optional(),
    showWebsite: z.boolean().optional(),
    useGlobalContact: z.literal(true),
  }),
]);

export const placementKeySchema = z.enum([
  "catalogue",
  "home_signature",
  "home_featured",
  "products_featured",
  "products_bestsellers",
]);

export const placementOverrideSchema = z
  .object({
    overrideTitle: z.string().trim().max(120).nullable().optional(),
    overrideDescription: z.string().trim().max(1200).nullable().optional(),
    overrideImageUrl: optionalSafeMediaUrlSchema,
    overrideAltText: z.string().trim().max(200).nullable().optional(),
    overrideCtaLabel: z.string().trim().max(60).nullable().optional(),
    overrideCtaHref: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .refine((v) => !v || isSafeHref(v), {
        message: "Override link must be a safe URL or relative path.",
      }),
  })
  .nullable()
  .optional();

export const productDataSchema = z.object({
  title: z.string().trim().min(1, "Product name is required.").max(120),
  shortDescription: z.string().trim().max(320).default(""),
  longDescription: z.string().trim().max(2000).default(""),
  imageUrl: safeMediaUrlSchema,
  altText: z.string().trim().max(200).default(""),
  ctaLabel: z.string().trim().min(1).max(60).default("Order Now"),
  ctaMode: z.enum(["whatsapp", "internal", "custom"]).default("whatsapp"),
  ctaHref: safeHrefSchema.default(""),
  whatsappMessage: z.string().trim().max(400).default(""),
});

export const createProductSchema = z.object({
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must use lowercase letters, numbers, and hyphens only.",
  }),
  categoryId: z.string().trim().min(1, "Category is required."),
  data: productDataSchema,
  placements: z
    .array(
      z.object({
        placementKey: placementKeySchema,
        enabled: z.boolean(),
        overrides: placementOverrideSchema,
      })
    )
    .optional(),
});

export const updateProductSchema = z.object({
  version: z.number().int().positive(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must use lowercase letters, numbers, and hyphens only.",
    })
    .optional(),
  categoryId: z.string().trim().min(1).optional(),
  data: productDataSchema,
  placements: z
    .array(
      z.object({
        placementKey: placementKeySchema,
        enabled: z.boolean(),
        overrides: placementOverrideSchema,
      })
    )
    .optional(),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(80)
    .refine((v) => v.toLowerCase() !== "all", {
      message: '"All" is reserved and generated automatically on the website.',
    }),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must use lowercase letters, numbers, and hyphens only.",
    }),
  description: z.string().trim().max(300).default(""),
});

export const sharedOfferSchema = z.object({
  headline: z.string().trim().min(1).max(80),
  subheadline: z.string().trim().min(1).max(120),
  homeDescription: z.string().trim().max(300),
  homeCtaLabel: z.string().trim().min(1).max(60),
  homeCtaHref: requiredSafeHrefSchema,
  productsCtaLabel: z.string().trim().min(1).max(60),
  whatsappMessage: z.string().trim().min(1).max(400),
  homeBackgroundImage: safeMediaUrlSchema,
  homeBackgroundAlt: z.string().trim().max(200).default(""),
});

export const newArrivalSchema = z.object({
  heading: z.string().trim().min(1).max(80),
  subheading: z.string().trim().min(1).max(140),
  description: z.string().trim().max(400),
  ctaLabel: z.string().trim().min(1).max(60),
  whatsappMessage: z.string().trim().min(1).max(400),
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200).default(""),
  linkedProductId: z.string().trim().nullable().optional(),
});

export const testimonialDataSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  location: z.string().trim().min(1, "Location is required.").max(100),
  avatarUrl: optionalSafeMediaUrlSchema,
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(1, "Quote is required.").max(1000),
  date: z.string().trim().max(60).nullable().optional(),
});

export const faqGroupSchema = z.object({
  title: z.string().trim().min(1, "Group title is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const faqItemSchema = z.object({
  groupId: z.string().trim().min(1, "Group is required."),
  question: z.string().trim().min(1, "Question is required.").max(300),
  blocks: z.array(richTextBlockSchema).min(1, "Answer needs at least one block.").max(30),
});

export const seoEntrySchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(320),
  ogImage: optionalSafeMediaUrlSchema,
});

export const navLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: requiredSafeHrefSchema,
});

export const socialLinkSchema = z.object({
  platform: z.enum(["instagram", "facebook", "tiktok"]),
  label: z.string().trim().min(1).max(40),
  href: requiredSafeHrefSchema,
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  companyName: z.string().trim().min(1).max(120),
  logoUrl: safeMediaUrlSchema,
  logoAlt: z.string().trim().max(120),
  phoneDisplay: z.string().trim().min(1).max(40),
  whatsappDigits: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^[0-9+\s-]+$/, "Enter a valid phone / WhatsApp number."),
  whatsappDefaultMessage: z.string().trim().max(300),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  address: z.string().trim().min(1).max(200),
  websiteUrl: requiredSafeHrefSchema,
  headerNavLinks: z.array(navLinkSchema).min(1).max(8),
  headerCtaLabel: z.string().trim().min(1).max(40),
  headerCtaHref: requiredSafeHrefSchema,
  footerDescription: z.string().trim().max(400),
  footerCompanyHeading: z.string().trim().min(1).max(40),
  footerCompanyLinks: z.array(navLinkSchema).max(8),
  footerExploreHeading: z.string().trim().min(1).max(40),
  footerExploreLinks: z.array(navLinkSchema).max(8),
  footerContactHeading: z.string().trim().min(1).max(40),
  socialLinks: z.array(socialLinkSchema).max(6),
  copyrightText: z.string().trim().min(1).max(180),
  developerCreditLabel: z.string().trim().max(60),
  developerName: z.string().trim().max(80),
  developerUrl: safeHrefSchema,
  developerLogoUrl: safeMediaUrlSchema,
  preloaderEnabled: z.boolean(),
  preloaderTitle: z.string().trim().min(1).max(80),
  preloaderSubtitle: z.string().trim().max(120),
  preloaderEnterWithSoundLabel: z.string().trim().min(1).max(60),
  preloaderEnterMutedLabel: z.string().trim().min(1).max(60),
  preloaderSkipLabel: z.string().trim().min(1).max(80),
  preloaderVideoUrl: safeMediaUrlSchema,
  audioEnabled: z.boolean(),
  audioTrackUrl: safeMediaUrlSchema,
  audioButtonLabel: z.string().trim().min(1).max(30),
  seoByRoute: z.object({
    home: seoEntrySchema,
    products: seoEntrySchema,
    about: seoEntrySchema,
    testimonials: seoEntrySchema,
    contact: seoEntrySchema,
    "help-faq": seoEntrySchema,
    "privacy-policy": seoEntrySchema,
    "terms-and-conditions": seoEntrySchema,
  }),
});

// Page section schemas by route:sectionKey
const homeHeroSchema = z.object({
  heading: z.string().trim().min(1).max(140),
  nepaliSubtitle: z.string().trim().max(180),
  description: z.string().trim().max(400),
  ctaLabel: z.string().trim().min(1).max(60),
  ctaHref: requiredSafeHrefSchema,
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const sectionHeadingSchema = z.object({
  title: z.string().trim().min(1).max(140),
  subtitle: z.string().trim().max(200).optional(),
  description: z.string().trim().max(500).optional(),
  viewMoreLabel: z.string().trim().max(60).optional(),
  viewMoreHref: safeHrefSchema.optional(),
});

const whyChooseSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().max(400),
  features: z
    .array(
      z.object({
        icon: z.string().trim().min(1).max(12),
        title: z.string().trim().min(1).max(80),
        description: z.string().trim().max(300),
        bgClass: z.enum(["bg-card-yellow", "bg-card-blue", "bg-card-pink"]),
      })
    )
    .min(1)
    .max(6),
});

const lifestyleSchema = z.object({
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const paymentPartnersSchema = z.object({
  heading: z.string().trim().min(1).max(100),
  partners: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        src: safeMediaUrlSchema,
        width: z.number().int().positive().max(4000),
        height: z.number().int().positive().max(4000),
      })
    )
    .max(10),
});

const aboutHeroSchema = z.object({
  heading: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(180),
  description: z.string().trim().max(600),
  ctaLabel: z.string().trim().min(1).max(60),
  ctaHref: requiredSafeHrefSchema,
  backgroundImage: safeMediaUrlSchema,
  backgroundAlt: z.string().trim().max(200),
});

const processSchema = z.object({
  heading: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(240),
  endBadgeLabel: z.string().trim().min(1).max(30),
  steps: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        title: z.string().trim().min(1).max(100),
        description: z.string().trim().max(400),
        imageUrl: safeMediaUrlSchema,
        imageAlt: z.string().trim().max(200),
      })
    )
    .max(12),
});

const missionVisionSchema = z.object({
  heading: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(300),
  visionTitle: z.string().trim().min(1).max(80),
  visionDescription: z.string().trim().max(600),
  missionTitle: z.string().trim().min(1).max(80),
  missionDescription: z.string().trim().max(600),
});

const ourPromiseSchema = z.object({
  heading: z.string().trim().min(1).max(120),
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
  paragraphs: z.array(z.string().trim().min(1).max(800)).max(6),
});

const testimonialsHeroSchema = z.object({
  srTitle: z.string().trim().min(1).max(100),
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const testimonialsCarouselSchema = z.object({
  heading: z.string().trim().min(1).max(140),
});

const testimonialsFeaturedSchema = z.object({
  srHeading: z.string().trim().min(1).max(100),
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const testimonialsCtaSchema = z.object({
  heading: z.string().trim().min(1).max(140),
  description: z.string().trim().max(400),
  ctaLabel: z.string().trim().min(1).max(60),
  ctaHref: requiredSafeHrefSchema,
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const contactBannerSchema = z.object({
  heading: z.string().trim().min(1).max(100),
  imageUrl: safeMediaUrlSchema,
  imageAlt: z.string().trim().max(200),
});

const contactFormSchema = z.object({
  firstNamePlaceholder: z.string().trim().min(1).max(80),
  lastNamePlaceholder: z.string().trim().min(1).max(80),
  emailPlaceholder: z.string().trim().min(1).max(80),
  phonePlaceholder: z.string().trim().min(1).max(80),
  helpTopicLabel: z.string().trim().min(1).max(120),
  helpTopicPlaceholder: z.string().trim().min(1).max(100),
  helpTopics: z.array(z.string().trim().min(1).max(100)).min(1).max(12),
  submitLabel: z.string().trim().min(1).max(60),
  submittingLabel: z.string().trim().min(1).max(60),
  successTitle: z.string().trim().min(1).max(100),
  successMessage: z.string().trim().min(1).max(300),
  errorMessage: z.string().trim().min(1).max(300),
  subjectLine: z.string().trim().min(1).max(160),
  fromName: z.string().trim().min(1).max(100),
});

const contactMapSchema = z.object({
  embedUrl: googleMapsEmbedSchema,
  title: z.string().trim().min(1).max(160),
});

const helpFaqHeaderSchema = z.object({
  badge: z.string().trim().max(60),
  title: z.string().trim().min(1).max(160),
  lastUpdated: z.string().trim().max(60),
  introParagraphs: z.array(z.string().trim().min(1).max(800)).max(6),
});

const helpFaqSupportSchema = z.object({
  heading: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500),
  whatsappCtaLabel: z.string().trim().min(1).max(60),
  whatsappMessage: z.string().trim().max(300),
  emailCtaLabel: z.string().trim().min(1).max(60),
  contactFormCtaLabel: z.string().trim().min(1).max(60),
});

const legalDocumentSchema = z.object({
  badge: z.string().trim().max(60),
  title: z.string().trim().min(1).max(160),
  effectiveDate: z.string().trim().max(60),
  lastUpdated: z.string().trim().max(60),
  introBlocks: z.array(richTextBlockSchema).max(10),
  tocTitle: z.string().trim().min(1).max(80),
  whatsappMessage: z.string().trim().max(300),
  sections: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        title: z.string().trim().min(1).max(180),
        blocks: z.array(richTextBlockSchema).min(1).max(40),
        footerNote: z.string().trim().max(400).optional(),
      })
    )
    .max(40),
});

const sharedRefSchema = z.object({
  useSharedOffer: z.boolean().optional(),
  useNewArrivalCampaign: z.boolean().optional(),
});

export function validatePageSectionData(
  sectionId: string,
  data: unknown
): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  const map: Record<string, z.ZodTypeAny> = {
    "home:hero": homeHeroSchema,
    "home:signature": sectionHeadingSchema,
    "home:featured_products": sectionHeadingSchema,
    "home:promo": sharedRefSchema,
    "home:why_choose_us": whyChooseSchema,
    "home:lifestyle": lifestyleSchema,
    "home:payment_partners": paymentPartnersSchema,
    "products:promo": sharedRefSchema,
    "products:categories": sectionHeadingSchema,
    "products:featured": sectionHeadingSchema,
    "products:new_arrival": sharedRefSchema,
    "products:bestsellers": sectionHeadingSchema,
    "about:hero": aboutHeroSchema,
    "about:process": processSchema,
    "about:mission_vision": missionVisionSchema,
    "about:promise": ourPromiseSchema,
    "testimonials:hero": testimonialsHeroSchema,
    "testimonials:carousel": testimonialsCarouselSchema,
    "testimonials:featured": testimonialsFeaturedSchema,
    "testimonials:cta": testimonialsCtaSchema,
    "contact:banner": contactBannerSchema,
    "contact:form": contactFormSchema,
    "contact:map": contactMapSchema,
    "help-faq:header": helpFaqHeaderSchema,
    "help-faq:support": helpFaqSupportSchema,
    "privacy-policy:document": legalDocumentSchema,
    "terms-and-conditions:document": legalDocumentSchema,
  };

  const schema = map[sectionId];
  if (!schema) {
    return { ok: false, error: `Unknown section ID: ${sectionId}` };
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const pathStr = first?.path?.length ? `${first.path.join(".")}: ` : "";
    return { ok: false, error: `${pathStr}${first?.message ?? "Invalid section data."}` };
  }

  return { ok: true, data: parsed.data as Record<string, unknown> };
}

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required.").max(120),
  password: z.string().min(1, "Password is required.").max(256),
});

export const reorderIdsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1).max(200),
});
