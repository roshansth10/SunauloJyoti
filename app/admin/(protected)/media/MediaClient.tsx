"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { adminFetch, AdminApiError, adminUploadMedia } from "@/lib/admin/client";
import type { MediaAssetRecord } from "@/lib/content/types";

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaAssetRecord[]>([]);
  const [kindFilter, setKindFilter] = useState<"all" | "image" | "audio" | "video">("all");
  const [uploadKind, setUploadKind] = useState<"image" | "audio" | "video">("image");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const query = kindFilter === "all" ? "?includeUsage=true" : `?kind=${kindFilter}&includeUsage=true`;
    try {
      const res = await adminFetch<{ items: MediaAssetRecord[] }>(`/api/admin/media${query}`);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load media library.");
    } finally {
      setLoading(false);
    }
  }, [kindFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setError("");
    setNotice("");
    try {
      await adminUploadMedia(file, uploadKind, undefined, setProgress);
      setNotice("File uploaded successfully.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleUpdateAlt(item: MediaAssetRecord, altText: string) {
    try {
      await adminFetch(`/api/admin/media/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ altText }),
      });
      setItems((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, altText } : m))
      );
      setNotice("Alt text saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update alt text.");
    }
  }

  async function handleDelete(item: MediaAssetRecord) {
    if (!window.confirm(`Delete "${item.originalFilename}"?`)) return;
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/media/${item.id}`, { method: "DELETE" });
      setNotice("Media deleted.");
      await load();
    } catch (err) {
      if (err instanceof AdminApiError && err.usage && err.usage.length > 0) {
        setError(
          `Cannot delete: still used in ${err.usage.map((u) => u.label).join(", ")}.`
        );
      } else {
        setError(err instanceof Error ? err.message : "Could not delete media.");
      }
    }
  }

  const accept =
    uploadKind === "image"
      ? "image/jpeg,image/png,image/webp"
      : uploadKind === "audio"
        ? "audio/mpeg,audio/mp4,audio/ogg,audio/wav"
        : "video/mp4,video/webm";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
          Media Library
        </h1>
        <p className="text-sm text-neutral-600">
          Upload photos from your phone camera/gallery, or manage approved audio and video
          files. Files currently used on the site are protected from deletion.
        </p>
      </div>

      {/* Upload Bar */}
      <div className="rounded-2xl border border-[#E7DCC8] bg-white p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <select
            value={uploadKind}
            onChange={(e) => setUploadKind(e.target.value as "image" | "audio" | "video")}
            className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
          >
            <option value="image">Image (JPG, PNG, WebP ≤ 5 MB)</option>
            <option value="audio">Audio (MP3, M4A, OGG, WAV ≤ 15 MB)</option>
            <option value="video">Video (MP4, WebM ≤ 25 MB)</option>
          </select>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C96F05] px-4 text-sm font-semibold text-white hover:bg-[#a85b04]">
            <Upload className="h-4 w-4" />
            <span>{uploading ? `Uploading ${progress}%` : "Upload File"}</span>
            <input
              type="file"
              accept={accept}
              onChange={handleUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
        {uploading && (
          <div className="h-2 rounded-full bg-amber-100 overflow-hidden">
            <div className="h-full bg-[#C96F05] transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      {/* Kind Filters */}
      <div className="flex flex-wrap gap-2">
        {(["all", "image", "audio", "video"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            className={`min-h-[40px] rounded-full px-4 text-xs font-semibold capitalize ${
              kindFilter === k
                ? "bg-[#2B1D0E] text-white"
                : "border border-neutral-300 bg-white text-neutral-700"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-neutral-500">Loading media...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#E7DCC8] bg-white overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-[#FAF7F0] flex items-center justify-center">
                {item.kind === "image" ? (
                  <Image
                    src={item.url}
                    alt={item.altText || item.originalFilename}
                    fill
                    sizes="(max-width: 640px) 95vw, 320px"
                    className="object-cover"
                  />
                ) : (
                  <span className="rounded-full bg-[#2B1D0E] px-3 py-1 text-xs font-semibold uppercase text-white">
                    {item.kind}
                  </span>
                )}
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#2B1D0E] break-all">
                    {item.originalFilename}
                  </p>
                  {typeof item.usageCount === "number" && item.usageCount > 0 && (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      In use ({item.usageCount})
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-neutral-500">
                  {(item.sizeBytes / 1024).toFixed(0)} KB
                  {item.width && item.height ? ` · ${item.width}×${item.height}` : ""} ·{" "}
                  {item.storageProvider === "static_public" ? "Starter asset" : "Uploaded"}
                </p>
                <input
                  type="text"
                  defaultValue={item.altText}
                  onBlur={(e) => {
                    if (e.target.value !== item.altText) {
                      handleUpdateAlt(item, e.target.value);
                    }
                  }}
                  placeholder="Alt text"
                  className="w-full min-h-[38px] rounded-lg border border-neutral-200 px-2.5 text-base sm:text-xs"
                />
                {item.storageProvider !== "static_public" && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="mt-auto inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
