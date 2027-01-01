import "server-only";
import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MediaKind } from "./validate";

export type StoredMediaResult = {
  storageKey: string;
  url: string;
  storageProvider: "vercel_blob" | "local_disk";
};

function getLocalUploadRoot(): string {
  return path.resolve(process.cwd(), ".data", "uploads");
}

export function isBlobStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isLocalMediaStorageAllowed(): boolean {
  if (process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV)) {
    return false;
  }
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_LOCAL_MEDIA_STORAGE === "true"
  );
}

export async function storeUploadedMedia(params: {
  buffer: Buffer;
  kind: MediaKind;
  mimeType: string;
  extension: string;
}): Promise<StoredMediaResult> {
  const uniqueKey = `uploads/${params.kind}/${Date.now()}-${randomUUID()}${params.extension}`;

  if (isBlobStorageConfigured()) {
    const blob = await put(uniqueKey, params.buffer, {
      access: "public",
      contentType: params.mimeType,
      addRandomSuffix: false,
    });
    return {
      storageKey: uniqueKey,
      url: blob.url,
      storageProvider: "vercel_blob",
    };
  }

  if (!isLocalMediaStorageAllowed()) {
    throw new Error(
      "Object storage (BLOB_READ_WRITE_TOKEN) is not configured for production uploads."
    );
  }

  const root = getLocalUploadRoot();
  const fullPath = path.resolve(root, uniqueKey);
  if (!fullPath.startsWith(root + path.sep)) {
    throw new Error("Invalid storage path.");
  }

  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, params.buffer);

  return {
    storageKey: uniqueKey,
    url: `/api/media/${uniqueKey}`,
    storageProvider: "local_disk",
  };
}

export async function readLocalMediaFile(keySegments: string[]): Promise<{
  buffer: Buffer;
  mimeType: string;
} | null> {
  if (!isLocalMediaStorageAllowed()) return null;

  const rel = keySegments.join("/");
  if (
    !rel ||
    rel.includes("..") ||
    rel.includes("\\") ||
    rel.startsWith("/")
  ) {
    return null;
  }

  const root = getLocalUploadRoot();
  const fullPath = path.resolve(root, rel);
  if (!fullPath.startsWith(root + path.sep)) {
    return null;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
  };
  const mimeType = mimeMap[ext];
  if (!mimeType) return null;

  try {
    const buffer = await readFile(fullPath);
    return { buffer, mimeType };
  } catch {
    return null;
  }
}

export async function deleteStoredMedia(params: {
  storageProvider: "static_public" | "vercel_blob" | "local_disk";
  storageKey: string;
  url: string;
}): Promise<void> {
  if (params.storageProvider === "static_public") {
    // Never delete bundled repo files from disk
    return;
  }

  if (params.storageProvider === "vercel_blob") {
    if (isBlobStorageConfigured()) {
      await del(params.url);
    }
    return;
  }

  const root = getLocalUploadRoot();
  const fullPath = path.resolve(root, params.storageKey);
  if (!fullPath.startsWith(root + path.sep)) return;
  try {
    await unlink(fullPath);
  } catch {
    // ignore missing file
  }
}
