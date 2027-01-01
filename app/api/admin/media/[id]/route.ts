import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { deleteStoredMedia } from "@/lib/media/storage";
import { findMediaUsage } from "@/lib/media/usage";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

const updateMediaSchema = z.object({
  altText: z.string().trim().max(200).optional(),
  focalPointX: z.number().min(0).max(1).optional(),
  focalPointY: z.number().min(0).max(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await readJsonBody(req);
  const parsed = updateMediaSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid media metadata.", 400);
  }

  const db = getDb();
  const [updated] = await db
    .update(mediaAssets)
    .set({
      ...(parsed.data.altText !== undefined ? { altText: parsed.data.altText } : {}),
      ...(parsed.data.focalPointX !== undefined ? { focalPointX: parsed.data.focalPointX } : {}),
      ...(parsed.data.focalPointY !== undefined ? { focalPointY: parsed.data.focalPointY } : {}),
      updatedAt: new Date(),
    })
    .where(eq(mediaAssets.id, id))
    .returning();

  if (!updated) {
    return jsonError("Media item not found.", 404);
  }

  return jsonOk({
    item: {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [asset] = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .limit(1);

  if (!asset) {
    return jsonError("Media item not found.", 404);
  }

  const usage = await findMediaUsage(asset.url);
  if (usage.length > 0) {
    return jsonError(
      "This media file is currently used on your website. Replace it there before deleting.",
      409,
      { usage }
    );
  }

  if (asset.storageProvider === "static_public") {
    return jsonError(
      "Built-in starter assets in public/ cannot be deleted from the dashboard.",
      409
    );
  }

  await deleteStoredMedia({
    storageProvider: asset.storageProvider,
    storageKey: asset.storageKey,
    url: asset.url,
  });

  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  return jsonOk({ ok: true });
}
