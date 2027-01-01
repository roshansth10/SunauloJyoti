"use client";

import { useEffect, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Save,
  Send,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/client";
import { slugify } from "@/lib/content/links";
import type { RichTextBlock } from "@/lib/content/types";
import RichTextEditor from "@/components/admin/RichTextEditor";

interface FaqItemRow {
  id: string;
  groupId: string;
  displayOrder: number;
  status: "draft" | "published" | "archived";
  version: number;
  hasDraftChanges: boolean;
  draftQuestion: string;
  draftBlocks: RichTextBlock[];
}

interface FaqGroupRow {
  id: string;
  slug: string;
  draftTitle: string;
  displayOrder: number;
  items: FaqItemRow[];
}

export default function AdminFaqsPage() {
  const [groups, setGroups] = useState<FaqGroupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [editingItem, setEditingItem] = useState<FaqItemRow | null>(null);
  const [creatingForGroup, setCreatingForGroup] = useState<string | null>(null);
  const [newQuestion, setNewQuestion] = useState("");
  const [newBlocks, setNewBlocks] = useState<RichTextBlock[]>([
    { type: "paragraph", runs: [{ text: "" }] },
  ]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{ groups: FaqGroupRow[] }>("/api/admin/faqs/groups");
      setGroups(res.groups);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load FAQs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!newGroupTitle.trim()) return;
    setError("");
    try {
      await adminFetch("/api/admin/faqs/groups", {
        method: "POST",
        body: JSON.stringify({
          title: newGroupTitle.trim(),
          slug: slugify(newGroupTitle),
        }),
      });
      setNewGroupTitle("");
      setNotice("FAQ group created.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create group.");
    }
  }

  async function createItem(groupId: string, publishNow: boolean) {
    setError("");
    try {
      const res = await adminFetch<{ item: { id: string } }>("/api/admin/faqs/items", {
        method: "POST",
        body: JSON.stringify({
          groupId,
          question: newQuestion,
          blocks: newBlocks,
        }),
      });
      if (publishNow) {
        await adminFetch(`/api/admin/faqs/items/${res.item.id}`, {
          method: "POST",
          body: JSON.stringify({ action: "publish" }),
        });
      }
      setCreatingForGroup(null);
      setNewQuestion("");
      setNewBlocks([{ type: "paragraph", runs: [{ text: "" }] }]);
      setNotice(publishNow ? "FAQ published!" : "FAQ saved as draft.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create FAQ.");
    }
  }

  async function saveItem(item: FaqItemRow, publishNow: boolean) {
    setError("");
    try {
      await adminFetch(`/api/admin/faqs/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          version: item.version,
          data: {
            groupId: item.groupId,
            question: item.draftQuestion,
            blocks: item.draftBlocks,
          },
        }),
      });
      if (publishNow) {
        await adminFetch(`/api/admin/faqs/items/${item.id}`, {
          method: "POST",
          body: JSON.stringify({ action: "publish" }),
        });
      }
      setEditingItem(null);
      setNotice(publishNow ? "FAQ published!" : "FAQ draft saved.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save FAQ.");
    }
  }

  async function itemAction(id: string, action: "publish" | "archive" | "restore") {
    try {
      await adminFetch(`/api/admin/faqs/items/${id}`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  async function moveItem(group: FaqGroupRow, idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= group.items.length) return;
    const copy = [...group.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setGroups((prev) =>
      prev.map((g) => (g.id === group.id ? { ...g, items: copy } : g))
    );
    await adminFetch("/api/admin/faqs/items/reorder", {
      method: "POST",
      body: JSON.stringify({ ids: copy.map((i) => i.id) }),
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
          FAQs
        </h1>
        <p className="text-sm text-neutral-600">
          Manage Help &amp; FAQ groups and answers using safe paragraphs, bullet lists, and
          links.
        </p>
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

      <form
        onSubmit={createGroup}
        className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-[#E7DCC8] bg-white p-4"
      >
        <input
          type="text"
          value={newGroupTitle}
          onChange={(e) => setNewGroupTitle(e.target.value)}
          placeholder="New FAQ group title (e.g. Wholesale Orders)"
          className="flex-1 min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
        />
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#2B1D0E] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Group
        </button>
      </form>

      {loading ? (
        <p className="py-10 text-center text-sm text-neutral-500">Loading FAQs...</p>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section
              key={group.id}
              className="rounded-2xl border border-[#E7DCC8] bg-white overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DCC8] bg-[#FAF7F0] px-4 py-3">
                <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
                  {group.draftTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setCreatingForGroup(group.id);
                    setNewQuestion("");
                    setNewBlocks([{ type: "paragraph", runs: [{ text: "" }] }]);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#C96F05] px-3 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Question
                </button>
              </div>

              <div className="p-4 space-y-3">
                {creatingForGroup === group.id && (
                  <div className="rounded-xl border border-[#C96F05]/50 bg-amber-50/40 p-3.5 space-y-3">
                    <input
                      type="text"
                      placeholder="Question *"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm font-semibold"
                    />
                    <RichTextEditor blocks={newBlocks} onChange={setNewBlocks} />
                    <div className="flex flex-wrap justify-end gap-2">
                      <button type="button" onClick={() => setCreatingForGroup(null)} className="min-h-[40px] rounded-xl border bg-white px-3.5 text-xs font-semibold">
                        Cancel
                      </button>
                      <button type="button" onClick={() => createItem(group.id, false)} className="min-h-[40px] rounded-xl border border-[#2B1D0E] bg-white px-3.5 text-xs font-semibold">
                        Save Draft
                      </button>
                      <button type="button" onClick={() => createItem(group.id, true)} className="min-h-[40px] rounded-xl bg-[#C96F05] px-3.5 text-xs font-semibold text-white">
                        Publish
                      </button>
                    </div>
                  </div>
                )}

                {group.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-neutral-200 p-3.5 space-y-2.5"
                  >
                    {editingItem?.id === item.id ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={editingItem.draftQuestion}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              draftQuestion: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm font-semibold"
                        />
                        <RichTextEditor
                          blocks={editingItem.draftBlocks}
                          onChange={(next) =>
                            setEditingItem({ ...editingItem, draftBlocks: next })
                          }
                        />
                        <div className="flex flex-wrap justify-end gap-2">
                          <button type="button" onClick={() => setEditingItem(null)} className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold">
                            Cancel
                          </button>
                          <button type="button" onClick={() => saveItem(editingItem, false)} className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold">
                            <Save className="h-3.5 w-3.5" /> Save Draft
                          </button>
                          <button type="button" onClick={() => saveItem(editingItem, true)} className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#C96F05] px-3.5 text-xs font-semibold text-white">
                            <Send className="h-3.5 w-3.5" /> Publish
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#2B1D0E]">
                              {item.draftQuestion}
                            </p>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              item.status === "published"
                                ? "bg-emerald-100 text-emerald-800"
                                : item.status === "archived"
                                  ? "bg-neutral-200 text-neutral-700"
                                  : "bg-amber-100 text-[#8A4A00]"
                            }`}>
                              {item.status}
                            </span>
                            {item.hasDraftChanges && (
                              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-[#7A3F00]">
                                Draft edits
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button type="button" onClick={() => moveItem(group, idx, -1)} disabled={idx === 0} className="flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-30" aria-label="Move up">
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => moveItem(group, idx, 1)} disabled={idx === group.items.length - 1} className="flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-30" aria-label="Move down">
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => setEditingItem(item)} className="min-h-[38px] rounded-lg bg-[#2B1D0E] px-3 text-xs font-semibold text-white">
                            Edit
                          </button>
                          {item.status === "archived" ? (
                            <button type="button" onClick={() => itemAction(item.id, "restore")} className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700" aria-label="Restore">
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button type="button" onClick={() => itemAction(item.id, "archive")} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700" aria-label="Archive">
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
