import { randomUUID } from "node:crypto";
import path from "node:path";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { storeUploadedMedia } from "@/lib/media/storage";
import { type MediaKind, validateUploadedMedia } from "@/lib/media/validate";
import { jsonError, jsonOk } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return jsonError("Invalid multipart upload request.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError("Please choose a file to upload.", 400);
  }

  const expectedKindRaw = formData.get("expectedKind");
  const expectedKind: MediaKind | undefined =
    expectedKindRaw === "image" || expectedKindRaw === "audio" || expectedKindRaw === "video"
      ? expectedKindRaw
      : undefined;

  const altTextRaw = formData.get("altText");
  const altText =
    typeof altTextRaw === "string"
      ? altTextRaw.trim().slice(0, 200)
      : path.parse(file.name).name.slice(0, 200);

  const bytes = Buffer.from(await file.arrayBuffer());
  const validation = await validateUploadedMedia(bytes, expectedKind);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  try {
    const stored = await storeUploadedMedia({
      buffer: bytes,
      kind: validation.data.kind,
      mimeType: validation.data.mimeType,
      extension: validation.data.extension,
    });

    const db = getDb();
    const now = new Date();
    const id = randomUUID();
    const safeFilename = path.basename(file.name || `upload${validation.data.extension}`).slice(0, 180);

    const [created] = await db
      .insert(mediaAssets)
      .values({
        id,
        storageKey: stored.storageKey,
        url: stored.url,
        storageProvider: stored.storageProvider,
        kind: validation.data.kind,
        mimeType: validation.data.mimeType,
        sizeBytes: validation.data.sizeBytes,
        width: validation.data.width,
        height: validation.data.height,
        altText,
        focalPointX: 0.5,
        focalPointY: 0.5,
        originalFilename: safeFilename,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return jsonOk(
      {
        item: {
          ...created,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
          usageCount: 0,
        },
      },
      201
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed.";
    const status = msg.includes("BLOB_READ_WRITE_TOKEN") ? 503 : 500;
    return jsonError(msg, status);
  }
}
