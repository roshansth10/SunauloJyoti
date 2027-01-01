"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowLeft,
  Copy,
  Eye,
  History,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Send,
  Smartphone,
} from "lucide-react";
import { adminFetch, AdminApiError } from "@/lib/admin/client";
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_DIGITS,
  getDefaultOrderMessage,
  slugify,
} from "@/lib/content/links";
import {
  PLACEMENT_META,
  type PlacementKey,
  type PlacementOverride,
  type ProductData,
} from "@/lib/content/types";
import MediaPickerModal from "./MediaPickerModal";
import RevisionDrawer from "./RevisionDrawer";

interface CategoryOption {
  id: string;
  name: string;
}

interface PlacementState {
  placementKey: PlacementKey;
  enabled: boolean;
  overrides: PlacementOverride;
}

const ALL_PLACEMENTS: PlacementKey[] = [
  "catalogue",
  "home_signature",
  "home_featured",
  "products_featured",
  "products_bestsellers",
];

const EMPTY_OVERRIDE: PlacementOverride = {
  overrideTitle: "",
  overrideDescription: "",
  overrideImageUrl: "",
  overrideAltText: "",
  overrideCtaLabel: "",
  overrideCtaHref: "",
};

function normalizeOverrideForSave(ov: PlacementOverride): PlacementOverride | null {
  const cleaned: PlacementOverride = {
    overrideTitle: ov.overrideTitle?.trim() || null,
    overrideDescription: ov.overrideDescription?.trim() || null,
    overrideImageUrl: ov.overrideImageUrl?.trim() || null,
    overrideAltText: ov.overrideAltText?.trim() || null,
    overrideCtaLabel: ov.overrideCtaLabel?.trim() || null,
    overrideCtaHref: ov.overrideCtaHref?.trim() || null,
  };
  const anySet = Object.values(cleaned).some(Boolean);
  return anySet ? cleaned : null;
}

function hasOverrideValues(ov: PlacementOverride): boolean {
  return Boolean(
    ov.overrideTitle?.trim() ||
      ov.overrideDescription?.trim() ||
      ov.overrideImageUrl?.trim() ||
      ov.overrideAltText?.trim() ||
      ov.overrideCtaLabel?.trim() ||
      ov.overrideCtaHref?.trim()
  );
}

export default function ProductEditor({
  mode,
  productId,
}: {
  mode: "create" | "edit";
  productId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [version, setVersion] = useState(1);
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [categoryId, setCategoryId] = useState("");
  const [data, setData] = useState<ProductData>({
    title: "",
    shortDescription: "",
    longDescription: "",
    imageUrl: "",
    altText: "",
    ctaLabel: "Order Now",
    ctaMode: "whatsapp",
    ctaHref: "",
    whatsappMessage: "",
  });

  const [placements, setPlacements] = useState<PlacementState[]>(
    ALL_PLACEMENTS.map((key) => ({
      placementKey: key,
      enabled: mode === "create" ? key === "catalogue" : false,
      overrides: { ...EMPTY_OVERRIDE },
    }))
  );

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [notice, setNotice] = useState("");
  const [previewMode, setPreviewMode] = useState<"catalogue" | "featured">("catalogue");
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"primary" | PlacementKey | null>(null);
  const [revisionsOpen, setRevisionsOpen] = useState(false);

  async function loadInitial() {
    setLoading(true);
    setError("");
    setConflict(false);
    try {
      if (mode === "create") {
        const res = await adminFetch<{ items: CategoryOption[] }>("/api/admin/categories");
        setCategories(res.items);
        if (res.items.length > 0 && !categoryId) {
          setCategoryId(res.items[0].id);
        }
      } else if (productId) {
        const res = await adminFetch<{
          item: {
            id: string;
            slug: string;
            categoryId: string;
            status: "draft" | "published" | "archived";
            version: number;
            draftData: ProductData;
            placements: {
              placementKey: PlacementKey;
              isDraftEnabled: boolean;
              draftOverrides: PlacementOverride | null;
            }[];
          };
          categories: CategoryOption[];
        }>(`/api/admin/products/${productId}`);

        setCategories(res.categories);
        setSlug(res.item.slug);
        setCategoryId(res.item.categoryId);
        setStatus(res.item.status);
        setVersion(res.item.version);
        setData(res.item.draftData);

        const plMap = new Map(res.item.placements.map((p) => [p.placementKey, p]));
        setPlacements(
          ALL_PLACEMENTS.map((key) => {
            const match = plMap.get(key);
            return {
              placementKey: key,
              enabled: match ? match.isDraftEnabled : false,
              overrides: {
                overrideTitle: match?.draftOverrides?.overrideTitle ?? "",
                overrideDescription: match?.draftOverrides?.overrideDescription ?? "",
                overrideImageUrl: match?.draftOverrides?.overrideImageUrl ?? "",
                overrideAltText: match?.draftOverrides?.overrideAltText ?? "",
                overrideCtaLabel: match?.draftOverrides?.overrideCtaLabel ?? "",
                overrideCtaHref: match?.draftOverrides?.overrideCtaHref ?? "",
              },
            };
          })
        );
        setDirty(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load product.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, productId]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateField<K extends keyof ProductData>(key: K, value: ProductData[K]) {
    setDirty(true);
    setData((prev) => {
      const next = { ...prev, [key]: value };
      if (mode === "create" && key === "title" && !slugTouched) {
        setSlug(slugify(String(value)));
      }
      return next;
    });
  }

  function updatePlacement(key: PlacementKey, patch: Partial<PlacementState>) {
    setDirty(true);
    setPlacements((prev) =>
      prev.map((p) => (p.placementKey === key ? { ...p, ...patch } : p))
    );
  }

  function updateOverride(key: PlacementKey, field: keyof PlacementOverride, value: string) {
    setDirty(true);
    setPlacements((prev) =>
      prev.map((p) =>
        p.placementKey === key
          ? { ...p, overrides: { ...p.overrides, [field]: value } }
          : p
      )
    );
  }

  function resetOverride(key: PlacementKey) {
    setDirty(true);
    setPlacements((prev) =>
      prev.map((p) =>
        p.placementKey === key ? { ...p, overrides: { ...EMPTY_OVERRIDE } } : p
      )
    );
  }

  const resolvedWhatsAppPreview = useMemo(() => {
    const msg =
      data.whatsappMessage.trim() || getDefaultOrderMessage(data.title || "your spice");
    return buildWhatsAppUrl(DEFAULT_WHATSAPP_DIGITS, msg);
  }, [data.title, data.whatsappMessage]);

  async function saveDraft(): Promise<string | null> {
    setError("");
    setNotice("");
    setConflict(false);

    if (!data.title.trim()) {
      setError("Please enter a product name.");
      return null;
    }
    if (!slug.trim()) {
      setError("Please enter a URL slug (lowercase letters, numbers, hyphens).");
      return null;
    }
    if (!categoryId) {
      setError("Please choose a category.");
      return null;
    }
    if (!data.imageUrl.trim()) {
      setError("Please upload or choose a product photo.");
      return null;
    }

    setSaving(true);
    const placementPayload = placements.map((p) => ({
      placementKey: p.placementKey,
      enabled: p.enabled,
      overrides: normalizeOverrideForSave(p.overrides),
    }));

    try {
      if (mode === "create") {
        const res = await adminFetch<{ item: { id: string; version: number } }>(
          "/api/admin/products",
          {
            method: "POST",
            body: JSON.stringify({
              slug: slug.trim(),
              categoryId,
              data: { ...data, altText: data.altText.trim() || data.title.trim() },
              placements: placementPayload,
            }),
          }
        );
        setDirty(false);
        setNotice("Draft saved.");
        return res.item.id;
      } else if (productId) {
        const res = await adminFetch<{ item: { version: number } }>(
          `/api/admin/products/${productId}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              version,
              slug: slug.trim(),
              categoryId,
              data: { ...data, altText: data.altText.trim() || data.title.trim() },
              placements: placementPayload,
            }),
          }
        );
        setVersion(res.item.version);
        setDirty(false);
        setNotice("Draft saved. Changes remain private until you publish.");
        return productId;
      }
      return null;
    } catch (err) {
      if (err instanceof AdminApiError && err.conflict) {
        setConflict(true);
      }
      setError(err instanceof Error ? err.message : "Could not save draft.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDraftClick() {
    const id = await saveDraft();
    if (mode === "create" && id) {
      router.replace(`/admin/products/${id}`);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setError("");
    setNotice("");
    try {
      const id = await saveDraft();
      if (!id) {
        setPublishing(false);
        return;
      }
      await adminFetch(`/api/admin/products/${id}/publish`, { method: "POST" });
      setStatus("published");
      setVersion((v) => v + 1);
      setDirty(false);
      setNotice("Published live on the website!");
      if (mode === "create") {
        router.replace(`/admin/products/${id}`);
      } else {
        await loadInitial();
        setNotice("Published live on the website!");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish product.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleStatusAction(action: "unpublish" | "archive" | "restore" | "duplicate") {
    if (!productId) return;
    if (action === "archive" && !window.confirm("Archive this product? It will be hidden from the website until restored.")) {
      return;
    }
    setError("");
    setNotice("");
    try {
      if (action === "duplicate") {
        const res = await adminFetch<{ item: { id: string } }>(
          `/api/admin/products/${productId}/duplicate`,
          { method: "POST" }
        );
        router.push(`/admin/products/${res.item.id}`);
        return;
      }
      await adminFetch(`/api/admin/products/${productId}/${action}`, { method: "POST" });
      await loadInitial();
      setNotice(
        action === "unpublish"
          ? "Product moved back to draft (hidden from public site)."
          : action === "archive"
            ? "Product archived and hidden from public site."
            : "Product restored as draft."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E7DCC8] bg-white p-8 text-center text-sm text-neutral-500">
        Loading product editor...
      </div>
    );
  }

  const previewFullText = data.longDescription
    ? `${data.shortDescription}${data.shortDescription ? "\n\n" : ""}${data.longDescription}`
    : data.shortDescription;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/admin/products"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7DCC8] bg-white text-[#2B1D0E] hover:border-[#C96F05]"
            aria-label="Back to products"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-xl sm:text-2xl font-bold text-[#2B1D0E]">
                {mode === "create" ? "Add New Product" : data.title || "Edit Product"}
              </h1>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                  status === "published"
                    ? "bg-emerald-100 text-emerald-800"
                    : status === "archived"
                      ? "bg-neutral-200 text-neutral-700"
                      : "bg-amber-100 text-[#8A4A00]"
                }`}
              >
                {status}
              </span>
            </div>
            <p className="text-xs text-neutral-600">
              {mode === "create"
                ? "New products default to the Products Catalogue when published."
                : `Single master record · Version ${version}`}
            </p>
          </div>
        </div>

        {mode === "edit" && productId && (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/preview/products"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </Link>
            <button
              type="button"
              onClick={() => setRevisionsOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
            >
              <History className="h-3.5 w-3.5" /> History
            </button>
            <button
              type="button"
              onClick={() => handleStatusAction("duplicate")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            {status === "archived" ? (
              <button
                type="button"
                onClick={() => handleStatusAction("restore")}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restore
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStatusAction("archive")}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700"
              >
                <Archive className="h-3.5 w-3.5" /> Archive
              </button>
            )}
          </div>
        )}
      </div>

      {conflict && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span>This product changed elsewhere. Reload to fetch the latest version.</span>
          <button
            type="button"
            onClick={loadInitial}
            className="min-h-[38px] rounded-lg bg-amber-700 px-3 text-xs font-semibold text-white"
          >
            Reload Latest
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Main Grid: Single-column on phone, 2-column with sticky preview on desktop */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          {/* Core Details */}
          <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#2B1D0E]">
              Product Details
            </h2>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="prod-title" className="text-sm font-semibold text-[#2B1D0E]">
                  Product Name * (English or नेपाली)
                </label>
                <span className="text-[11px] text-neutral-500">{data.title.length}/120</span>
              </div>
              <input
                id="prod-title"
                type="text"
                maxLength={120}
                value={data.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g., Special Garam Masala"
                className="w-full min-h-[48px] rounded-xl border border-neutral-300 px-3.5 text-base outline-none focus:border-[#C96F05] focus:ring-2 focus:ring-[#C96F05]/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prod-slug" className="text-sm font-semibold text-[#2B1D0E]">
                  Stable Slug *
                </label>
                <input
                  id="prod-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setDirty(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="special-garam-masala"
                  className="w-full min-h-[48px] rounded-xl border border-neutral-300 px-3.5 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                />
                <p className="text-[11px] text-neutral-500">
                  Lowercase letters, numbers, and hyphens only.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-cat" className="text-sm font-semibold text-[#2B1D0E]">
                  Category *
                </label>
                <select
                  id="prod-cat"
                  value={categoryId}
                  onChange={(e) => {
                    setDirty(true);
                    setCategoryId(e.target.value);
                  }}
                  className="w-full min-h-[48px] rounded-xl border border-neutral-300 bg-white px-3.5 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="prod-short" className="text-sm font-semibold text-[#2B1D0E]">
                  Short Description (Card Preview)
                </label>
                <span className="text-[11px] text-neutral-500">
                  {data.shortDescription.length}/320
                </span>
              </div>
              <textarea
                id="prod-short"
                rows={3}
                maxLength={320}
                value={data.shortDescription}
                onChange={(e) => updateField("shortDescription", e.target.value)}
                placeholder="Write a crisp description in English or नेपाली..."
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base leading-relaxed outline-none focus:border-[#C96F05] focus:ring-2 focus:ring-[#C96F05]/15"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="prod-long" className="text-sm font-semibold text-[#2B1D0E]">
                  Longer Details (Optional — expandable on card)
                </label>
                <span className="text-[11px] text-neutral-500">
                  {data.longDescription.length}/2000
                </span>
              </div>
              <textarea
                id="prod-long"
                rows={3}
                maxLength={2000}
                value={data.longDescription}
                onChange={(e) => updateField("longDescription", e.target.value)}
                placeholder="Ingredients, pairing tips, or aroma notes..."
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base leading-relaxed outline-none focus:border-[#C96F05]"
              />
            </div>
          </section>

          {/* Image & Alt Text */}
          <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#2B1D0E]">
              Product Photo
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-[#FAF7F0]">
                {data.imageUrl ? (
                  <Image
                    src={data.imageUrl}
                    alt={data.altText || data.title || "Product preview"}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-400">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="flex-1 w-full space-y-3">
                <button
                  type="button"
                  onClick={() => setPickerTarget("primary")}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#2B1D0E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3f2b16]"
                >
                  <ImageIcon className="h-4 w-4" />
                  <span>{data.imageUrl ? "Replace / Upload Photo" : "Choose / Upload Photo"}</span>
                </button>
                <div className="space-y-1">
                  <label htmlFor="prod-alt" className="text-xs font-semibold text-neutral-700">
                    Image Alt Text (Accessibility)
                  </label>
                  <input
                    id="prod-alt"
                    type="text"
                    maxLength={200}
                    value={data.altText}
                    onChange={(e) => updateField("altText", e.target.value)}
                    placeholder={data.title || "Describe the product packet"}
                    className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Order CTA Settings */}
          <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#2B1D0E]">
              Order Button (CTA)
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prod-cta-label" className="text-sm font-semibold text-[#2B1D0E]">
                  Button Label
                </label>
                <input
                  id="prod-cta-label"
                  type="text"
                  maxLength={60}
                  value={data.ctaLabel}
                  onChange={(e) => updateField("ctaLabel", e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="prod-cta-mode" className="text-sm font-semibold text-[#2B1D0E]">
                  Button Action
                </label>
                <select
                  id="prod-cta-mode"
                  value={data.ctaMode}
                  onChange={(e) =>
                    updateField("ctaMode", e.target.value as ProductData["ctaMode"])
                  }
                  className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                >
                  <option value="whatsapp">WhatsApp Order Message</option>
                  <option value="internal">Internal Page (/products)</option>
                  <option value="custom">Custom Safe URL</option>
                </select>
              </div>
            </div>

            {data.ctaMode === "whatsapp" ? (
              <div className="space-y-1.5">
                <label htmlFor="prod-wa-msg" className="text-sm font-semibold text-[#2B1D0E]">
                  WhatsApp Message
                </label>
                <textarea
                  id="prod-wa-msg"
                  rows={2}
                  maxLength={400}
                  value={data.whatsappMessage}
                  onChange={(e) => updateField("whatsappMessage", e.target.value)}
                  placeholder={getDefaultOrderMessage(data.title || "Product Name")}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                />
                <p className="text-[11px] text-neutral-500 break-all">
                  Generates: <span className="font-mono">{resolvedWhatsAppPreview}</span>
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="prod-cta-href" className="text-sm font-semibold text-[#2B1D0E]">
                  Destination URL
                </label>
                <input
                  id="prod-cta-href"
                  type="text"
                  value={data.ctaHref}
                  onChange={(e) => updateField("ctaHref", e.target.value)}
                  placeholder="/products"
                  className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                />
              </div>
            )}
          </section>

          {/* Placements & Overrides */}
          <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#2B1D0E]">
                Where This Product Appears
              </h2>
              <p className="text-xs text-neutral-600 mt-0.5">
                Edit this product once here. Only add section overrides when a specific
                banner needs a different photo or longer copy.
              </p>
            </div>

            <div className="space-y-3">
              {placements.map((pl) => {
                const meta = PLACEMENT_META[pl.placementKey];
                const overridden = hasOverrideValues(pl.overrides);
                return (
                  <div
                    key={pl.placementKey}
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      pl.enabled
                        ? "border-[#C96F05]/50 bg-[#FAF7F0]/70"
                        : "border-neutral-200 bg-white"
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pl.enabled}
                        onChange={(e) =>
                          updatePlacement(pl.placementKey, { enabled: e.target.checked })
                        }
                        className="mt-1 h-5 w-5 rounded border-neutral-300 text-[#C96F05] accent-[#C96F05]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#2B1D0E]">
                            {meta.label}
                          </span>
                          <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600">
                            {meta.page}
                          </span>
                          {overridden && (
                            <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-[#7A3F00]">
                              Override active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-600">{meta.description}</p>
                      </div>
                    </label>

                    {pl.enabled && meta.supportsOverrides && (
                      <div className="border-t border-[#E7DCC8] pt-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                            Optional section overrides
                          </span>
                          {overridden && (
                            <button
                              type="button"
                              onClick={() => resetOverride(pl.placementKey)}
                              className="text-xs font-semibold text-[#C96F05] hover:underline"
                            >
                              Reset to default
                            </button>
                          )}
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder={`Override title (default: ${data.title || "master"})`}
                            value={pl.overrides.overrideTitle ?? ""}
                            onChange={(e) =>
                              updateOverride(pl.placementKey, "overrideTitle", e.target.value)
                            }
                            className="min-h-[42px] rounded-lg border border-neutral-300 bg-white px-3 text-base sm:text-xs outline-none focus:border-[#C96F05]"
                          />
                          <input
                            type="text"
                            placeholder="Override CTA link (e.g. /products)"
                            value={pl.overrides.overrideCtaHref ?? ""}
                            onChange={(e) =>
                              updateOverride(pl.placementKey, "overrideCtaHref", e.target.value)
                            }
                            className="min-h-[42px] rounded-lg border border-neutral-300 bg-white px-3 text-base sm:text-xs outline-none focus:border-[#C96F05]"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Override marketing copy (leave blank to use master description)"
                          value={pl.overrides.overrideDescription ?? ""}
                          onChange={(e) =>
                            updateOverride(pl.placementKey, "overrideDescription", e.target.value)
                          }
                          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base sm:text-xs outline-none focus:border-[#C96F05]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPickerTarget(pl.placementKey)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>
                              {pl.overrides.overrideImageUrl
                                ? "Change override photo"
                                : "Set alternate photo"}
                            </span>
                          </button>
                          {pl.overrides.overrideImageUrl && (
                            <span className="truncate max-w-[200px] text-[11px] text-neutral-600">
                              {pl.overrides.overrideImageUrl}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Live Phone Card Preview */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-6 rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-[#C96F05]" />
                <h2 className="font-display text-sm font-bold text-[#2B1D0E]">
                  Live Phone Card Preview
                </h2>
              </div>
              <div className="inline-flex rounded-lg border border-neutral-200 p-0.5 bg-[#FAF7F0]">
                <button
                  type="button"
                  onClick={() => setPreviewMode("catalogue")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    previewMode === "catalogue"
                      ? "bg-[#2B1D0E] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Catalogue
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("featured")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    previewMode === "featured"
                      ? "bg-[#2B1D0E] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Featured
                </button>
              </div>
            </div>

            <div className="mx-auto max-w-[260px] rounded-2xl border-2 border-[#2B1D0E]/15 bg-[#FAF9F5] p-3">
              {previewMode === "catalogue" ? (
                <div className="flex flex-col justify-between rounded-xl border border-neutral-200/80 bg-white p-3 shadow-xs">
                  <div>
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#FAF7F0]">
                      {data.imageUrl ? (
                        <Image
                          src={data.imageUrl}
                          alt={data.altText || data.title || "Preview"}
                          fill
                          sizes="220px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                          No photo yet
                        </div>
                      )}
                    </div>
                    <div className="mt-3 text-center">
                      <h3 className="font-display text-sm font-semibold text-brand-dark line-clamp-1">
                        {data.title || "Product Name"}
                      </h3>
                      {previewFullText && (
                        <>
                          <p
                            className={`mt-1 text-xs leading-relaxed text-neutral-500 whitespace-pre-line ${
                              previewExpanded ? "" : "line-clamp-2"
                            }`}
                          >
                            {previewFullText}
                          </p>
                          {(previewFullText.length > 82 || data.longDescription.trim()) && (
                            <button
                              type="button"
                              onClick={() => setPreviewExpanded((v) => !v)}
                              className="mt-1 text-[11px] font-semibold text-brand-orange"
                            >
                              {previewExpanded ? "Show less" : "Read more"}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex min-h-[40px] items-center justify-center rounded-lg bg-brand-orange text-xs font-semibold text-white">
                    {data.ctaLabel || "Order Now"}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col overflow-hidden rounded-xl2 bg-brand-cream/60 shadow-sm ring-1 ring-black/5">
                  <div className="relative aspect-[4/3] w-full bg-white">
                    {data.imageUrl ? (
                      <Image
                        src={data.imageUrl}
                        alt={data.altText || data.title || "Preview"}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                        No photo yet
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2.5 p-4">
                    <h3 className="font-display text-base font-semibold text-brand-dark">
                      {data.title || "Product Name"}
                    </h3>
                    <p className="text-xs leading-relaxed text-neutral-500">
                      {data.shortDescription || "Short description preview appears here."}
                    </p>
                    <span className="inline-flex self-start rounded-lg bg-brand-orange px-4 py-2 text-xs font-semibold text-white">
                      {data.ctaLabel || "Order Now"}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <p className="text-center text-[11px] text-neutral-500">
              Preview reflects unsaved edits immediately.
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Save / Publish Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7DCC8] bg-white/95 px-3 py-2.5 backdrop-blur-sm lg:left-64"
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5">
          <span className="hidden sm:inline text-xs font-medium text-neutral-600">
            {dirty ? "Unsaved changes" : status === "published" ? "All changes saved" : "Draft mode"}
          </span>
          <div className="flex flex-1 sm:flex-none items-center justify-end gap-2">
            {mode === "edit" && status === "published" && (
              <button
                type="button"
                onClick={() => handleStatusAction("unpublish")}
                className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Unpublish
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraftClick}
              disabled={saving || publishing}
              className="inline-flex flex-1 sm:flex-none min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#2B1D0E] bg-white px-4 text-sm font-semibold text-[#2B1D0E] hover:bg-[#FAF7F0] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving || publishing}
              className="inline-flex flex-1 sm:flex-none min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-sm font-semibold text-white hover:bg-[#a85b04] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{publishing ? "Publishing..." : "Publish"}</span>
            </button>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        kind="image"
        currentUrl={
          pickerTarget === "primary"
            ? data.imageUrl
            : pickerTarget
              ? placements.find((p) => p.placementKey === pickerTarget)?.overrides
                  .overrideImageUrl ?? ""
              : ""
        }
        onSelect={(url, alt) => {
          if (pickerTarget === "primary") {
            setDirty(true);
            setData((prev) => ({
              ...prev,
              imageUrl: url,
              altText: prev.altText || alt || prev.title,
            }));
          } else if (pickerTarget) {
            updateOverride(pickerTarget, "overrideImageUrl", url);
          }
        }}
        onClose={() => setPickerTarget(null)}
      />

      {productId && (
        <RevisionDrawer
          open={revisionsOpen}
          entityType="product"
          entityId={productId}
          title="Product History"
          onRestored={loadInitial}
          onClose={() => setRevisionsOpen(false)}
        />
      )}
    </div>
  );
}
