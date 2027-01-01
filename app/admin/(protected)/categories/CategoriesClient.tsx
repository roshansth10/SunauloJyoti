"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { adminFetch, AdminApiError } from "@/lib/admin/client";
import { slugify } from "@/lib/content/links";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  productCount: number;
}

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [reassignTo, setReassignTo] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{ items: CategoryRow[] }>("/api/admin/categories");
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      await adminFetch("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: newName,
          slug: slugify(newName),
          description: newDesc,
        }),
      });
      setNewName("");
      setNewDesc("");
      setNotice("Category created.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create category.");
    }
  }

  async function handleSaveEdit() {
    if (!editing) return;
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/categories/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editing.name,
          slug: editing.slug,
          description: editing.description,
        }),
      });
      setEditing(null);
      setNotice("Category updated.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update category.");
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setItems(copy);
    await adminFetch("/api/admin/categories/reorder", {
      method: "POST",
      body: JSON.stringify({ ids: copy.map((c) => c.id) }),
    });
  }

  async function handleDelete(cat: CategoryRow, chosenReassign?: string) {
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
        body: JSON.stringify({ reassignToCategoryId: chosenReassign || undefined }),
      });
      setDeleteTarget(null);
      setReassignTo("");
      setNotice(`Deleted "${cat.name}".`);
      load();
    } catch (err) {
      if (err instanceof AdminApiError && err.requiresReassignment) {
        setDeleteTarget(cat);
        const firstOther = items.find((x) => x.id !== cat.id);
        setReassignTo(firstOther?.id ?? "");
      } else {
        setError(err instanceof Error ? err.message : "Could not delete category.");
      }
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
          Categories
        </h1>
        <p className="text-sm text-neutral-600">
          The &ldquo;All&rdquo; filter pill is added automatically on the Products page.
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

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-3"
      >
        <h2 className="font-display text-base font-bold text-[#2B1D0E]">Add Category</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name (e.g. Whole Spices)"
            className="min-h-[46px] rounded-xl border border-neutral-300 px-3.5 text-base sm:text-sm outline-none focus:border-[#C96F05]"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="min-h-[46px] rounded-xl border border-neutral-300 px-3.5 text-base sm:text-sm outline-none focus:border-[#C96F05]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C96F05] px-4 py-2 text-sm font-semibold text-white hover:bg-[#a85b04]"
        >
          <Plus className="h-4 w-4" /> Create Category
        </button>
      </form>

      {/* List */}
      {loading ? (
        <p className="py-10 text-center text-sm text-neutral-500">Loading categories...</p>
      ) : (
        <div className="space-y-3">
          {items.map((cat, idx) => (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#E7DCC8] bg-white p-4 space-y-3"
            >
              {editing?.id === cat.id ? (
                <div className="space-y-3">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={editing.name}
                      onChange={(e) =>
                        setEditing({ ...editing, name: e.target.value, slug: slugify(e.target.value) })
                      }
                      className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
                    />
                    <input
                      type="text"
                      value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                      className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveEdit}
                      className="min-h-[42px] rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="min-h-[42px] rounded-xl border border-neutral-300 px-4 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-[#2B1D0E]">
                      {cat.name}{" "}
                      <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 font-sans text-[11px] font-semibold text-[#8A4A00]">
                        {cat.productCount} products
                      </span>
                    </p>
                    {cat.description && (
                      <p className="text-xs text-neutral-600 mt-0.5">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 disabled:opacity-30"
                      aria-label={`Move ${cat.name} up`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 disabled:opacity-30"
                      aria-label={`Move ${cat.name} down`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(cat)}
                      className="min-h-[44px] rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (cat.productCount > 0) {
                          setDeleteTarget(cat);
                          const other = items.find((x) => x.id !== cat.id);
                          setReassignTo(other?.id ?? "");
                        } else if (window.confirm(`Delete category "${cat.name}"?`)) {
                          handleDelete(cat);
                        }
                      }}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Mandatory Reassignment Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
                Reassign Products First
              </h2>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-neutral-700">
              <strong>{deleteTarget.name}</strong> is used by{" "}
              <strong>{deleteTarget.productCount}</strong> product(s). Choose which
              category they should move to before deleting it.
            </p>
            <select
              value={reassignTo}
              onChange={(e) => setReassignTo(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
            >
              {items
                .filter((x) => x.id !== deleteTarget.id)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-neutral-300 px-4 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!reassignTo}
                onClick={() => handleDelete(deleteTarget, reassignTo)}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                Reassign &amp; Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
