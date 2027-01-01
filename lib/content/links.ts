export const DEFAULT_WHATSAPP_DIGITS = "9779869246570";
export const DEFAULT_PHONE_DISPLAY = "+977 9869246570";
export const DEFAULT_EMAIL = "jyotifoodproduct2083@gmail.com";
export const DEFAULT_WEBSITE_URL = "https://jyotifoodproduct.com.np/";

const TRUSTED_MAP_HOSTS = new Set(["www.google.com", "maps.google.com"]);
const ALLOWED_BLOB_SUFFIX = ".public.blob.vercel-storage.com";

export function normalizeWhatsAppDigits(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP_DIGITS;
  // Normalize 10-digit Nepali local numbers starting with 9 to include 977
  if (digits.length === 10 && digits.startsWith("9")) {
    return `977${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const digits = normalizeWhatsAppDigits(whatsappDigits);
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${digits}${encoded ? `?text=${encoded}` : ""}`;
}

export function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    );
  } catch {
    return false;
  }
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    return parsed.hostname.endsWith(ALLOWED_BLOB_SUFFIX);
  } catch {
    return false;
  }
}

export function isValidGoogleMapsEmbedUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (!TRUSTED_MAP_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    return parsed.pathname.startsWith("/maps/embed");
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function sanitizeTextForDisplay(text: string): string {
  return text.replace(/\u0000/g, "");
}

export function getDefaultOrderMessage(productTitle: string): string {
  return `Hey, I would like to order ${productTitle} from Sunaulo Jyoti`;
}

export function resolveSafeHrefOrFallback(url: string | undefined | null, fallback = "/products"): string {
  if (!url) return fallback;
  return isSafeHref(url) ? url.trim() : fallback;
}
