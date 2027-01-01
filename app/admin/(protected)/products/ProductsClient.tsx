"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/client";
import { PLACEMENT_META, type PlacementKey } from "@/lib/content/types";

interface ProductRow {
  id: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  hasUnpublishedChanges: boolean;
  draftData: {
    title: string;
    shortDescription: string;
    imageUrl: string;
    altText: string;
  };
  placements: {
    placementKey: PlacementKey;
    isDraftEnabled: boolean;
    isPublished: boolean;
  }[];
}

interface CategoryOption {
  id: string;
  name: string;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [items, setItems] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (status) params.set("status", status);
    try {
      const res = await adminFetch<{ items: ProductRow[]; categories: CategoryOption[] }>(
        `/api/admin/products?${params.toString()}`
      );
      setItems(res.items);
      setCategories(res.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, status]);

  useEffect(() => {
    const t = setTimeout(load, 150);
    return () => clearTimeout(t);
  }, [load]);

  async function saveOrder(nextList: ProductRow[]) {
    setItems(nextList);
    try {
      await adminFetch("/api/admin/products/reorder", {
        method: "POST",
        body: JSON.stringify({
          placementKey: "catalogue",
          ids: nextList.map((i) => i.id),
        }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save order.");
      load();
    }
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    saveOrder(copy);
  }

  async function handleAction(id: string, action: "duplicate" | "archive" | "restore") {
    if (action === "archive" && !window.confirm("Archive this product? It will be hidden from the website.")) {
      return;
    }
    try {
      if (action === "duplicate") {
        const res = await adminFetch<{ item: { id: string } }>(
          `/api/admin/products/${id}/duplicate`,
          { method: "POST" }
        );
        router.push(`/admin/products/${res.item.id}`);
        return;
      }
      await adminFetch(`/api/admin/products/${id}/${action}`, { method: "POST" });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  const canReorder = !search.trim() && !categoryId && !status;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
            Products
          </h1>
          <p className="text-sm text-neutral-600">
            One master record per spice, shared across all sections.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C96F05] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#a85b04]"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-2.5 sm:grid-cols-3 rounded-2xl border border-[#E7DCC8] bg-white p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search spices..."
            className="w-full min-h-[44px] rounded-xl border border-neutral-300 pl-9 pr-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Filter by category"
          className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-neutral-500">Loading products...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center space-y-3">
          <p className="text-sm text-neutral-600">No products match your filters.</p>
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C96F05] px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add First Product
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {canReorder && (
            <p className="text-xs text-neutral-500">
              Drag cards or use arrows to reorder the Products Catalogue.
            </p>
          )}
          {items.map((item, idx) => (
            <div
              key={item.id}
              draggable={canReorder}
              onDragStart={() => setDragId(item.id)}
              onDragOver={(e) => {
                if (canReorder) e.preventDefault();
              }}
              onDrop={() => {
                if (!canReorder || !dragId || dragId === item.id) return;
                const from = items.findIndex((x) => x.id === dragId);
                if (from === -1) return;
                const copy = [...items];
                const [moved] = copy.splice(from, 1);
                copy.splice(idx, 0, moved);
                setDragId(null);
                saveOrder(copy);
              }}
              className="rounded-2xl border border-[#E7DCC8] bg-white p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-[#FAF7F0]">
                  <Image
                    src={item.draftData.imageUrl}
                    alt={item.draftData.altText || item.draftData.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/admin/products/${item.id}`}
                      className="font-display text-base font-bold text-[#2B1D0E] hover:text-[#C96F05] truncate"
                    >
                      {item.draftData.title}
                    </Link>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.status === "archived"
                            ? "bg-neutral-200 text-neutral-700"
                            : "bg-amber-100 text-[#8A4A00]"
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.hasUnpublishedChanges && (
                      <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-[#7A3F00]">
                        Draft edits
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-neutral-600">{item.categoryName}</p>
                  <p className="text-xs text-neutral-500 line-clamp-2">
                    {item.draftData.shortDescription}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {item.placements
                      .filter((p) => p.isDraftEnabled)
                      .map((p) => (
                        <span
                          key={p.placementKey}
                          className="rounded bg-[#FAF7F0] border border-[#E7DCC8] px-1.5 py-0.5 text-[10px] text-neutral-700"
                        >
                          {PLACEMENT_META[p.placementKey].label}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-neutral-100 pt-2.5 sm:border-0 sm:pt-0">
                {canReorder && (
                  <>
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.draftData.title} up`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label={`Move ${item.draftData.title} down`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </>
                )}
                <Link
                  href={`/admin/products/${item.id}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2B1D0E] px-3.5 text-xs font-semibold text-white hover:bg-[#3f2b16]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleAction(item.id, "duplicate")}
                  aria-label={`Duplicate ${item.draftData.title}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:border-[#C96F05]"
                >
                  <Copy className="h-4 w-4" />
                </button>
                {item.status === "archived" ? (
                  <button
                    type="button"
                    onClick={() => handleAction(item.id, "restore")}
                    aria-label={`Restore ${item.draftData.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(item.id, "archive")}
                    aria-label={`Archive ${item.draftData.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700"
                  >
                    <Archive className="h-4 w-4" />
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
