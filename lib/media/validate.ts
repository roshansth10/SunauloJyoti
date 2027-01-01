import "server-only";
import sharp from "sharp";

export type MediaKind = "image" | "audio" | "video";

export interface ValidatedUpload {
  kind: MediaKind;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB
export const MIN_IMAGE_DIM = 50;
export const MAX_IMAGE_DIM = 8000;

function matchesBytes(buf: Buffer, offset: number, expected: number[]): boolean {
  if (buf.length < offset + expected.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (buf[offset + i] !== expected[i]) return false;
  }
  return true;
}

function detectMimeByMagicBytes(buf: Buffer): {
  kind: MediaKind;
  mimeType: string;
  extension: string;
} | null {
  if (buf.length < 12) return null;

  // Explicitly block text/HTML/SVG/XML/script headers
  const headAscii = buf.subarray(0, Math.min(buf.length, 256)).toString("utf8").trimStart().toLowerCase();
  if (
    headAscii.startsWith("<svg") ||
    headAscii.startsWith("<?xml") ||
    headAscii.startsWith("<!doctype") ||
    headAscii.startsWith("<html") ||
    headAscii.startsWith("<script") ||
    headAscii.startsWith("#!")
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (matchesBytes(buf, 0, [0xff, 0xd8, 0xff])) {
    return { kind: "image", mimeType: "image/jpeg", extension: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesBytes(buf, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { kind: "image", mimeType: "image/png", extension: ".png" };
  }

  // WebP: RIFF....WEBP
  if (
    matchesBytes(buf, 0, [0x52, 0x49, 0x46, 0x46]) &&
    matchesBytes(buf, 8, [0x57, 0x45, 0x42, 0x50])
  ) {
    return { kind: "image", mimeType: "image/webp", extension: ".webp" };
  }

  // WAV: RIFF....WAVE
  if (
    matchesBytes(buf, 0, [0x52, 0x49, 0x46, 0x46]) &&
    matchesBytes(buf, 8, [0x57, 0x41, 0x56, 0x45])
  ) {
    return { kind: "audio", mimeType: "audio/wav", extension: ".wav" };
  }

  // OGG: OggS
  if (matchesBytes(buf, 0, [0x4f, 0x67, 0x67, 0x53])) {
    return { kind: "audio", mimeType: "audio/ogg", extension: ".ogg" };
  }

  // WebM: 1A 45 DF A3
  if (matchesBytes(buf, 0, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { kind: "video", mimeType: "video/webm", extension: ".webm" };
  }

  // MP3: ID3 tag or MPEG sync frame (FF FB / FF F3 / FF F2 / FF FA)
  if (
    matchesBytes(buf, 0, [0x49, 0x44, 0x33]) ||
    (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
  ) {
    return { kind: "audio", mimeType: "audio/mpeg", extension: ".mp3" };
  }

  // MP4 / M4A: ftyp box at offset 4
  if (matchesBytes(buf, 4, [0x66, 0x74, 0x79, 0x70])) {
    const brand = buf.subarray(8, 12).toString("ascii").toLowerCase();
    if (brand.startsWith("m4a") || brand.startsWith("m4b")) {
      return { kind: "audio", mimeType: "audio/mp4", extension: ".m4a" };
    }
    return { kind: "video", mimeType: "video/mp4", extension: ".mp4" };
  }

  return null;
}

export async function validateUploadedMedia(
  buffer: Buffer,
  expectedKind?: MediaKind
): Promise<{ ok: true; data: ValidatedUpload } | { ok: false; error: string }> {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: "File is empty." };
  }

  const detected = detectMimeByMagicBytes(buffer);
  if (!detected) {
    return {
      ok: false,
      error:
        "Unsupported or unsafe file type. Allowed: JPG, PNG, WebP images; MP3, M4A, OGG, WAV audio; MP4, WebM video.",
    };
  }

  if (expectedKind && detected.kind !== expectedKind) {
    return {
      ok: false,
      error: `Expected a ${expectedKind} file, but received a ${detected.kind} file.`,
    };
  }

  if (detected.kind === "image") {
    if (buffer.length > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image exceeds the 5 MB limit." };
    }

    try {
      const metadata = await sharp(buffer).metadata();
      const width = metadata.width ?? 0;
      const height = metadata.height ?? 0;
      if (width < MIN_IMAGE_DIM || height < MIN_IMAGE_DIM) {
        return {
          ok: false,
          error: `Image is too small (${width}×${height}px). Minimum is ${MIN_IMAGE_DIM}×${MIN_IMAGE_DIM}px.`,
        };
      }
      if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
        return {
          ok: false,
          error: `Image dimensions (${width}×${height}px) exceed ${MAX_IMAGE_DIM}×${MAX_IMAGE_DIM}px.`,
        };
      }
      return {
        ok: true,
        data: {
          ...detected,
          sizeBytes: buffer.length,
          width,
          height,
        },
      };
    } catch {
      return { ok: false, error: "Corrupted or invalid image file." };
    }
  }

  if (detected.kind === "audio") {
    if (buffer.length > MAX_AUDIO_BYTES) {
      return { ok: false, error: "Audio file exceeds the 15 MB limit." };
    }
    return {
      ok: true,
      data: { ...detected, sizeBytes: buffer.length, width: null, height: null },
    };
  }

  if (buffer.length > MAX_VIDEO_BYTES) {
    return { ok: false, error: "Video file exceeds the 25 MB limit." };
  }
  return {
    ok: true,
    data: { ...detected, sizeBytes: buffer.length, width: null, height: null },
  };
}
