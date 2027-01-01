import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  settings: "settings",
  products: "products",
  categories: "categories",
  promotions: "promotions",
  testimonials: "testimonials",
  faqs: "faqs",
  page: (route: string) => `page:${route}`,
} as const;

export function revalidatePublicContent(tags: string[], paths: string[] = []): void {
  const uniqueTags = Array.from(new Set(tags));
  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag);
    } catch {
      // Safe no-op outside Next.js request context (e.g. Vitest)
    }
  }

  const uniquePaths = Array.from(new Set(paths));
  for (const p of uniquePaths) {
    try {
      revalidatePath(p);
    } catch {
      // Safe no-op outside Next.js request context
    }
  }
}

export const ALL_PUBLIC_PATHS = [
  "/",
  "/products",
  "/about",
  "/testimonials",
  "/contact",
  "/help-faq",
  "/privacy-policy",
  "/terms-and-conditions",
];
