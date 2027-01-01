import type { Config } from "drizzle-kit";

function normalizeDrizzleUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();
    const isNeonHost =
      parsed.hostname.toLowerCase() === "neon.tech" ||
      parsed.hostname.toLowerCase().endsWith(".neon.tech");
    if (
      sslMode === "require" ||
      sslMode === "prefer" ||
      sslMode === "verify-ca" ||
      (isNeonHost && !sslMode)
    ) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL
      ? normalizeDrizzleUrl(process.env.DATABASE_URL)
      : "postgresql://localhost:5432/sunaulo_jyoti",
  },
} satisfies Config;
