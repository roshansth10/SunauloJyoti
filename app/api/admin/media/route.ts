import { desc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { findMediaUsage } from "@/lib/media/usage";
import { jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const kind = req.nextUrl.searchParams.get("kind");

  const rows =
    kind === "image" || kind === "audio" || kind === "video"
      ? await db
          .select()
          .from(mediaAssets)
          .where(eq(mediaAssets.kind, kind))
          .orderBy(desc(mediaAssets.createdAt))
      : await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));

  const includeUsage = req.nextUrl.searchParams.get("includeUsage") === "true";
  const items = await Promise.all(
    rows.map(async (r) => {
      const usageCount = includeUsage ? (await findMediaUsage(r.url)).length : undefined;
      return {
        ...r,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
        usageCount,
      };
    })
  );

  return jsonOk({ items });
}
