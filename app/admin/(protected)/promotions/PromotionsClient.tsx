"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Image as ImageIcon, Save, Send } from "lucide-react";
import { adminFetch } from "@/lib/admin/client";
import type { NewArrivalData, SharedOfferData } from "@/lib/content/types";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_DIGITS } from "@/lib/content/links";
import MediaPickerModal from "@/components/admin/MediaPickerModal";

interface PromoRow<T> {
  id: string;
  version: number;
  hasDraftChanges: boolean;
  draftData: T;
}

interface ProductOpt {
  id: string;
  draftData: { title: string };
}

export default function AdminPromotionsPage() {
  const [offer, setOffer] = useState<PromoRow<SharedOfferData> | null>(null);
  const [newArrival, setNewArrival] = useState<PromoRow<NewArrivalData> | null>(null);
  const [products, setProducts] = useState<ProductOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pickerFor, setPickerFor] = useState<"offer" | "arrival" | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [offerRes, arrRes, prodRes] = await Promise.all([
        adminFetch<{ item: PromoRow<SharedOfferData> }>("/api/admin/promotions/first-order-offer"),
        adminFetch<{ item: PromoRow<NewArrivalData> }>("/api/admin/promotions/new-arrival-campaign"),
        adminFetch<{ items: ProductOpt[] }>("/api/admin/products"),
      ]);
      setOffer(offerRes.item);
      setNewArrival(arrRes.item);
      setProducts(prodRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load promotions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function savePromo(id: string, version: number, data: unknown, publish: boolean) {
    setError("");
    setNotice("");
    try {
      await adminFetch(`/api/admin/promotions/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ version, data }),
      });
      if (publish) {
        await adminFetch(`/api/admin/promotions/${id}/publish`, { method: "POST" });
      }
      await load();
      setNotice(
        publish
          ? id === "first-order-offer"
            ? "First Order Offer published across BOTH Home and Products banners!"
            : "New Arrival campaign published live!"
          : "Draft saved."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save promotion.");
    }
  }

  if (loading || !offer || !newArrival) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">
        {error || "Loading promotions..."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
          Promotions
        </h1>
        <p className="text-sm text-neutral-600">
          Update the shared first-order discount offer and the New Arrival spotlight.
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

      {/* Shared First Order Offer */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#2B1D0E]">
              Shared First-Order Offer
            </h2>
            <p className="text-xs text-neutral-600">
              Updates both the <strong>Home</strong> promo banner and the{" "}
              <strong>Products</strong> top offer banner together.
            </p>
          </div>
          {offer.hasDraftChanges && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-[#8A4A00]">
              Draft edits
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Discount Headline</label>
            <input
              type="text"
              value={offer.draftData.headline}
              onChange={(e) =>
                setOffer({ ...offer, draftData: { ...offer.draftData, headline: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Subheadline</label>
            <input
              type="text"
              value={offer.draftData.subheadline}
              onChange={(e) =>
                setOffer({ ...offer, draftData: { ...offer.draftData, subheadline: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#2B1D0E]">Home Banner Description</label>
          <input
            type="text"
            value={offer.draftData.homeDescription}
            onChange={(e) =>
              setOffer({ ...offer, draftData: { ...offer.draftData, homeDescription: e.target.value } })
            }
            className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Home Button Label</label>
            <input
              type="text"
              value={offer.draftData.homeCtaLabel}
              onChange={(e) =>
                setOffer({ ...offer, draftData: { ...offer.draftData, homeCtaLabel: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Home Button Link</label>
            <input
              type="text"
              value={offer.draftData.homeCtaHref}
              onChange={(e) =>
                setOffer({ ...offer, draftData: { ...offer.draftData, homeCtaHref: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Products Button Label</label>
            <input
              type="text"
              value={offer.draftData.productsCtaLabel}
              onChange={(e) =>
                setOffer({ ...offer, draftData: { ...offer.draftData, productsCtaLabel: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#2B1D0E]">
            Products Banner WhatsApp Message
          </label>
          <textarea
            rows={2}
            value={offer.draftData.whatsappMessage}
            onChange={(e) =>
              setOffer({ ...offer, draftData: { ...offer.draftData, whatsappMessage: e.target.value } })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
          />
          <p className="text-[11px] text-neutral-500 break-all">
            {buildWhatsAppUrl(DEFAULT_WHATSAPP_DIGITS, offer.draftData.whatsappMessage)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative h-16 w-28 overflow-hidden rounded-lg border bg-[#FAF7F0]">
            <Image src={offer.draftData.homeBackgroundImage} alt="Offer background" fill sizes="112px" className="object-cover" />
          </div>
          <button
            type="button"
            onClick={() => setPickerFor("offer")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold"
          >
            <ImageIcon className="h-3.5 w-3.5" /> Change Home Background
          </button>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-3">
          <button
            type="button"
            onClick={() => savePromo(offer.id, offer.version, offer.draftData, false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] bg-white px-4 text-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => savePromo(offer.id, offer.version, offer.draftData, true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white"
          >
            <Send className="h-3.5 w-3.5" /> Publish Offer
          </button>
        </div>
      </section>

      {/* New Arrival Campaign */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#2B1D0E]">
              New Arrival Campaign
            </h2>
            <p className="text-xs text-neutral-600">
              Spotlight banner on the Products page (currently Special Black Pepper).
            </p>
          </div>
          {newArrival.hasDraftChanges && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-[#8A4A00]">
              Draft edits
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Heading</label>
            <input
              type="text"
              value={newArrival.draftData.heading}
              onChange={(e) =>
                setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, heading: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">Subheading</label>
            <input
              type="text"
              value={newArrival.draftData.subheading}
              onChange={(e) =>
                setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, subheading: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#2B1D0E]">Description</label>
          <textarea
            rows={2}
            value={newArrival.draftData.description}
            onChange={(e) =>
              setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, description: e.target.value } })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">CTA Button Label</label>
            <input
              type="text"
              value={newArrival.draftData.ctaLabel}
              onChange={(e) =>
                setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, ctaLabel: e.target.value } })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2B1D0E]">
              Linked Product (Optional)
            </label>
            <select
              value={newArrival.draftData.linkedProductId ?? ""}
              onChange={(e) =>
                setNewArrival({
                  ...newArrival,
                  draftData: {
                    ...newArrival.draftData,
                    linkedProductId: e.target.value || null,
                  },
                })
              }
              className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
            >
              <option value="">None (standalone campaign)</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.draftData.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#2B1D0E]">WhatsApp Message</label>
          <textarea
            rows={2}
            value={newArrival.draftData.whatsappMessage}
            onChange={(e) =>
              setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, whatsappMessage: e.target.value } })
            }
            className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="relative h-20 w-20 overflow-hidden rounded-lg border bg-[#FCF6D8]">
            <Image src={newArrival.draftData.imageUrl} alt={newArrival.draftData.imageAlt || "Campaign"} fill sizes="80px" className="object-contain" />
          </div>
          <button
            type="button"
            onClick={() => setPickerFor("arrival")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold"
          >
            <ImageIcon className="h-3.5 w-3.5" /> Replace Campaign Image
          </button>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-3">
          <button
            type="button"
            onClick={() => savePromo(newArrival.id, newArrival.version, newArrival.draftData, false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] bg-white px-4 text-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => savePromo(newArrival.id, newArrival.version, newArrival.draftData, true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white"
          >
            <Send className="h-3.5 w-3.5" /> Publish Campaign
          </button>
        </div>
      </section>

      <MediaPickerModal
        open={pickerFor !== null}
        kind="image"
        onSelect={(url) => {
          if (pickerFor === "offer") {
            setOffer({ ...offer, draftData: { ...offer.draftData, homeBackgroundImage: url } });
          } else if (pickerFor === "arrival") {
            setNewArrival({ ...newArrival, draftData: { ...newArrival.draftData, imageUrl: url } });
          }
          setPickerFor(null);
        }}
        onClose={() => setPickerFor(null)}
      />
    </div>
  );
}
