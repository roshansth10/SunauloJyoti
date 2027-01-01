"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Send,
  Star,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/client";
import type { TestimonialData } from "@/lib/content/types";
import MediaPickerModal from "@/components/admin/MediaPickerModal";

interface TestimonialRow {
  id: string;
  isFeatured: boolean;
  displayOrder: number;
  status: "draft" | "published" | "archived";
  version: number;
  hasDraftChanges: boolean;
  draftData: TestimonialData;
}

const BLANK_DATA: TestimonialData = {
  name: "",
  location: "",
  avatarUrl: null,
  rating: 5,
  quote: "",
  date: null,
};

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [newIsFeatured, setNewIsFeatured] = useState(false);
  const [newData, setNewData] = useState<TestimonialData>({ ...BLANK_DATA });
  const [pickerOpen, setPickerOpen] = useState<"new" | "edit" | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{ items: TestimonialRow[] }>("/api/admin/testimonials");
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load testimonials.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(publishNow: boolean) {
    setError("");
    setNotice("");
    try {
      const res = await adminFetch<{ item: { id: string } }>("/api/admin/testimonials", {
        method: "POST",
        body: JSON.stringify({ isFeatured: newIsFeatured, data: newData }),
      });
      if (publishNow) {
        await adminFetch(`/api/admin/testimonials/${res.item.id}`, {
          method: "POST",
          body: JSON.stringify({ action: "publish" }),
        });
      }
      setCreating(false);
      setNewData({ ...BLANK_DATA });
      setNewIsFeatured(false);
      setNotice(publishNow ? "Testimonial published!" : "Testimonial saved as draft.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create testimonial.");
    }
  }

  async function handleSaveEdit(row: TestimonialRow, publishNow: boolean) {
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/testimonials/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          version: row.version,
          isFeatured: row.isFeatured,
          data: row.draftData,
        }),
      });
      if (publishNow) {
        await adminFetch(`/api/admin/testimonials/${row.id}`, {
          method: "POST",
          body: JSON.stringify({ action: "publish" }),
        });
      }
      setEditing(null);
      setNotice(publishNow ? "Testimonial published!" : "Draft saved.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save testimonial.");
    }
  }

  async function handleAction(id: string, action: "publish" | "unpublish" | "archive" | "restore") {
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/testimonials/${id}`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      setNotice(`Testimonial updated (${action}).`);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setItems(copy);
    await adminFetch("/api/admin/testimonials/reorder", {
      method: "POST",
      body: JSON.stringify({ ids: copy.map((t) => t.id) }),
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
            Testimonials
          </h1>
          <p className="text-sm text-neutral-600">
            Manage carousel reviews and the featured customer quote. Empty photo falls back
            to styled initials.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C96F05] px-4 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Review
        </button>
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

      {creating && (
        <section className="rounded-2xl border border-[#C96F05]/50 bg-white p-4 sm:p-5 space-y-3">
          <h2 className="font-display text-base font-bold">New Testimonial</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Customer name *"
              value={newData.name}
              onChange={(e) => setNewData({ ...newData, name: e.target.value })}
              className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
            <input
              type="text"
              placeholder="Location (e.g. Chitwan) *"
              value={newData.location}
              onChange={(e) => setNewData({ ...newData, location: e.target.value })}
              className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
            <select
              value={newData.rating}
              onChange={(e) => setNewData({ ...newData, rating: Number(e.target.value) })}
              className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Date (optional, e.g. May 5, 2025)"
              value={newData.date ?? ""}
              onChange={(e) => setNewData({ ...newData, date: e.target.value || null })}
              className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Customer quote *"
            value={newData.quote}
            onChange={(e) => setNewData({ ...newData, quote: e.target.value })}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={newIsFeatured}
                onChange={(e) => setNewIsFeatured(e.target.checked)}
                className="accent-[#C96F05]"
              />
              Featured Quote Story
            </label>
            <button
              type="button"
              onClick={() => setPickerOpen("new")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {newData.avatarUrl ? "Change Photo" : "Add Optional Photo"}
            </button>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setCreating(false)} className="min-h-[42px] rounded-xl border px-4 text-xs font-semibold">
              Cancel
            </button>
            <button type="button" onClick={() => handleCreate(false)} className="min-h-[42px] rounded-xl border border-[#2B1D0E] px-4 text-xs font-semibold">
              Save Draft
            </button>
            <button type="button" onClick={() => handleCreate(true)} className="min-h-[42px] rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white">
              Publish
            </button>
          </div>
        </section>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-neutral-500">Loading testimonials...</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-2xl border border-[#E7DCC8] bg-white p-4 space-y-3">
              {editing?.id === item.id ? (
                <div className="space-y-3">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={editing.draftData.name}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          draftData: { ...editing.draftData, name: e.target.value },
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
                    />
                    <input
                      type="text"
                      value={editing.draftData.location}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          draftData: { ...editing.draftData, location: e.target.value },
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
                    />
                    <select
                      value={editing.draftData.rating}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          draftData: { ...editing.draftData, rating: Number(e.target.value) },
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Date (optional)"
                      value={editing.draftData.date ?? ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          draftData: { ...editing.draftData, date: e.target.value || null },
                        })
                      }
                      className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={editing.draftData.quote}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        draftData: { ...editing.draftData, quote: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={editing.isFeatured}
                        onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                        className="accent-[#C96F05]"
                      />
                      Featured Quote
                    </label>
                    <button
                      type="button"
                      onClick={() => setPickerOpen("edit")}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-3 text-xs font-semibold"
                    >
                      <ImageIcon className="h-3.5 w-3.5" /> Photo
                    </button>
                    {editing.draftData.avatarUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            draftData: { ...editing.draftData, avatarUrl: null },
                          })
                        }
                        className="text-xs text-red-600"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" onClick={() => setEditing(null)} className="min-h-[42px] rounded-xl border px-3.5 text-xs font-semibold">
                      Cancel
                    </button>
                    <button type="button" onClick={() => handleSaveEdit(editing, false)} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold">
                      <Save className="h-3.5 w-3.5" /> Save Draft
                    </button>
                    <button type="button" onClick={() => handleSaveEdit(editing, true)} className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-3.5 text-xs font-semibold text-white">
                      <Send className="h-3.5 w-3.5" /> Publish
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex gap-3 min-w-0">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#FFF7E6] flex items-center justify-center font-display font-bold text-[#C96F05]">
                      {item.draftData.avatarUrl ? (
                        <Image src={item.draftData.avatarUrl} alt={item.draftData.name} fill sizes="48px" className="object-cover" />
                      ) : (
                        item.draftData.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-display text-base font-bold text-[#2B1D0E]">
                          {item.draftData.name}
                        </p>
                        {item.isFeatured && (
                          <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-[#7A3F00]">
                            Featured
                          </span>
                        )}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.status === "archived"
                              ? "bg-neutral-200 text-neutral-700"
                              : "bg-amber-100 text-[#8A4A00]"
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <p className="flex items-center gap-1 text-xs text-neutral-600">
                        <span>{item.draftData.location}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5 text-[#C96F05]">
                          {item.draftData.rating} <Star className="h-3 w-3 fill-current" />
                        </span>
                        {item.draftData.date && <span>· {item.draftData.date}</span>}
                      </p>
                      <p className="text-sm text-neutral-700">&ldquo;{item.draftData.quote}&rdquo;</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="flex h-10 w-10 items-center justify-center rounded-xl border disabled:opacity-30" aria-label="Move up">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="flex h-10 w-10 items-center justify-center rounded-xl border disabled:opacity-30" aria-label="Move down">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => setEditing(item)} className="min-h-[40px] rounded-xl bg-[#2B1D0E] px-3 text-xs font-semibold text-white">
                      Edit
                    </button>
                    {item.status !== "published" && item.status !== "archived" && (
                      <button type="button" onClick={() => handleAction(item.id, "publish")} className="min-h-[40px] rounded-xl bg-[#C96F05] px-3 text-xs font-semibold text-white">
                        Publish
                      </button>
                    )}
                    {item.status === "archived" ? (
                      <button type="button" onClick={() => handleAction(item.id, "restore")} className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700" aria-label="Restore">
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    ) : (
                      <button type="button" onClick={() => handleAction(item.id, "archive")} className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700" aria-label="Archive">
                        <Archive className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen !== null}
        kind="image"
        onSelect={(url) => {
          if (pickerOpen === "new") {
            setNewData({ ...newData, avatarUrl: url });
          } else if (pickerOpen === "edit" && editing) {
            setEditing({
              ...editing,
              draftData: { ...editing.draftData, avatarUrl: url },
            });
          }
          setPickerOpen(null);
        }}
        onClose={() => setPickerOpen(null)}
      />
    </div>
  );
}
