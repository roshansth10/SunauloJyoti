import "server-only";
import { unstable_cache } from "next/cache";
import type { Metadata } from "next";
import type { PublicPageRoute, SiteSettingsData } from "@/lib/content/types";
import { CACHE_TAGS } from "./revalidate";
import {
  loadSettings,
  resolveAboutPage,
  resolveContactPage,
  resolveHelpFaqPage,
  resolveHomePage,
  resolveLegalPage,
  resolveProductsPage,
  resolveTestimonialsPage,
} from "./resolvers";

export const getPublicSettings = unstable_cache(
  () => loadSettings("published"),
  ["public-settings"],
  { tags: [CACHE_TAGS.settings], revalidate: 60 }
);

export const getPublicHomePage = unstable_cache(
  () => resolveHomePage("published"),
  ["public-home"],
  {
    tags: [CACHE_TAGS.page("home"), CACHE_TAGS.products, CACHE_TAGS.promotions, CACHE_TAGS.settings],
    revalidate: 60,
  }
);

export const getPublicProductsPage = unstable_cache(
  () => resolveProductsPage("published"),
  ["public-products"],
  {
    tags: [
      CACHE_TAGS.page("products"),
      CACHE_TAGS.products,
      CACHE_TAGS.categories,
      CACHE_TAGS.promotions,
      CACHE_TAGS.settings,
    ],
    revalidate: 60,
  }
);

export const getPublicAboutPage = unstable_cache(
  () => resolveAboutPage("published"),
  ["public-about"],
  { tags: [CACHE_TAGS.page("about")], revalidate: 60 }
);

export const getPublicTestimonialsPage = unstable_cache(
  () => resolveTestimonialsPage("published"),
  ["public-testimonials"],
  { tags: [CACHE_TAGS.page("testimonials"), CACHE_TAGS.testimonials], revalidate: 60 }
);

export const getPublicContactPage = unstable_cache(
  () => resolveContactPage("published"),
  ["public-contact"],
  { tags: [CACHE_TAGS.page("contact"), CACHE_TAGS.settings], revalidate: 60 }
);

export const getPublicHelpFaqPage = unstable_cache(
  () => resolveHelpFaqPage("published"),
  ["public-help-faq"],
  { tags: [CACHE_TAGS.page("help-faq"), CACHE_TAGS.faqs, CACHE_TAGS.settings], revalidate: 60 }
);

export const getPublicPrivacyPolicyPage = unstable_cache(
  () => resolveLegalPage("published", "privacy-policy"),
  ["public-privacy-policy"],
  { tags: [CACHE_TAGS.page("privacy-policy"), CACHE_TAGS.settings], revalidate: 60 }
);

export const getPublicTermsPage = unstable_cache(
  () => resolveLegalPage("published", "terms-and-conditions"),
  ["public-terms-and-conditions"],
  { tags: [CACHE_TAGS.page("terms-and-conditions"), CACHE_TAGS.settings], revalidate: 60 }
);

export function buildMetadataFromSettings(
  settings: SiteSettingsData,
  route: PublicPageRoute
): Metadata {
  const seo = settings.seoByRoute?.[route];
  if (!seo) {
    return { title: settings.brandName };
  }
  return {
    title: seo.title,
    description: seo.description || undefined,
    openGraph: {
      title: seo.title,
      description: seo.description || undefined,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    icons: {
      icon: settings.logoUrl,
      shortcut: settings.logoUrl,
      apple: settings.logoUrl,
    },
  };
}
