"use client";

import { useEffect, useState } from "react";
import { History, RotateCcw, X } from "lucide-react";
import { adminFetch } from "@/lib/admin/client";

interface RevisionItem {
  id: string;
  action: string;
  version: number;
  summary: string;
  createdAt: string;
}

export default function RevisionDrawer({
  open,
  entityType,
  entityId,
  title = "Revision History",
  onRestored,
  onClose,
}: {
  open: boolean;
  entityType: string;
  entityId: string;
  title?: string;
  onRestored: () => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<RevisionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !entityId) return;
    setLoading(true);
    setError("");
    adminFetch<{ items: RevisionItem[] }>(
      `/api/admin/revisions?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(entityId)}`
    )
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message || "Could not load revisions."))
      .finally(() => setLoading(false));
  }, [open, entityType, entityId]);

  if (!open) return null;

  async function handleRollback(id: string) {
    setRestoringId(id);
    setError("");
    try {
      await adminFetch(`/api/admin/revisions/${id}/rollback`, { method: "POST" });
      onRestored();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not restore revision.");
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-[#C96F05]" />
            <h2 className="font-display text-base font-bold text-[#2B1D0E]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close revision history"
            className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
          {loading ? (
            <p className="py-10 text-center text-sm text-neutral-500">Loading history...</p>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">
              No saved revisions yet.
            </p>
          ) : (
            items.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/60 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-[#8A4A00]">
                    v{rev.version} · {rev.action.replace(/_/g, " ")}
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    {new Date(rev.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-neutral-700">{rev.summary}</p>
                <button
                  type="button"
                  onClick={() => handleRollback(rev.id)}
                  disabled={restoringId !== null}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C96F05]/40 bg-white px-3 text-xs font-semibold text-[#C96F05] hover:bg-amber-50 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{restoringId === rev.id ? "Restoring..." : "Restore to draft"}</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
