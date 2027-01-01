"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Check, Search, Upload, X } from "lucide-react";
import { adminFetch, adminUploadMedia } from "@/lib/admin/client";

interface MediaItem {
  id: string;
  url: string;
  kind: "image" | "audio" | "video";
  originalFilename: string;
  altText: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

export default function MediaPickerModal({
  open,
  kind = "image",
  currentUrl,
  onSelect,
  onClose,
}: {
  open: boolean;
  kind?: "image" | "audio" | "video";
  currentUrl?: string;
  onSelect: (url: string, altText?: string) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError("");
    adminFetch<{ items: MediaItem[] }>(`/api/admin/media?kind=${kind}`)
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message || "Could not load media library."))
      .finally(() => setLoading(false));
  }, [open, kind]);

  if (!open) return null;

  const filtered = items.filter((it) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      it.originalFilename.toLowerCase().includes(q) ||
      it.altText.toLowerCase().includes(q) ||
      it.url.toLowerCase().includes(q)
    );
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const res = await adminUploadMedia(file, kind, undefined, setProgress);
      setItems((prev) => [res.item, ...prev]);
      onSelect(res.item.url, res.item.altText);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const accept =
    kind === "image"
      ? "image/jpeg,image/png,image/webp"
      : kind === "audio"
        ? "audio/mpeg,audio/mp4,audio/ogg,audio/wav"
        : "video/mp4,video/webm";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Choose ${kind}`}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 sm:px-5">
          <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
            Choose {kind === "image" ? "Photo" : kind === "audio" ? "Audio" : "Video"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-neutral-600 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-neutral-100 p-3 sm:p-4 space-y-3 bg-[#FAF7F0]">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C96F05] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a85b04] transition-colors shrink-0">
              <Upload className="h-4 w-4" />
              <span>{uploading ? `Uploading ${progress}%` : `Upload from Device`}</span>
              <input
                type="file"
                accept={accept}
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search filenames..."
                className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white pl-9 pr-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
              />
            </div>
          </div>
          {uploading && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-amber-100">
              <div
                className="h-full bg-[#C96F05] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {loading ? (
            <p className="py-12 text-center text-sm text-neutral-500">Loading library...</p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-500">
              No {kind} files found. Upload one above.
            </p>
          ) : kind === "image" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filtered.map((item) => {
                const selected = item.url === currentUrl;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.url, item.altText);
                      onClose();
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                      selected
                        ? "border-[#C96F05] ring-2 ring-[#C96F05]/40"
                        : "border-neutral-200 hover:border-[#C96F05]/60"
                    }`}
                  >
                    <div className="relative aspect-square w-full bg-[#FAF7F0]">
                      <Image
                        src={item.url}
                        alt={item.altText || item.originalFilename}
                        fill
                        sizes="(max-width: 640px) 45vw, 180px"
                        className="object-cover"
                      />
                      {selected && (
                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#C96F05] text-white shadow">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <p className="truncate px-2 py-1.5 text-[11px] font-medium text-neutral-700">
                      {item.originalFilename}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((item) => {
                const selected = item.url === currentUrl;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.url, item.altText);
                      onClose();
                    }}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left ${
                      selected
                        ? "border-[#C96F05] bg-amber-50"
                        : "border-neutral-200 hover:border-[#C96F05]/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#2B1D0E]">
                        {item.originalFilename}
                      </p>
                      <p className="truncate text-xs text-neutral-500">{item.url}</p>
                    </div>
                    {selected && <Check className="h-4 w-4 text-[#C96F05] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
