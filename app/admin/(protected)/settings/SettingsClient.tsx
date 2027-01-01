"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  History,
  Image as ImageIcon,
  Save,
  Send,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/client";
import {
  PUBLIC_PAGE_ROUTES,
  type PublicPageRoute,
  type SiteSettingsData,
} from "@/lib/content/types";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import RevisionDrawer from "@/components/admin/RevisionDrawer";

export default function AdminSettingsPage() {
  const [data, setData] = useState<SiteSettingsData | null>(null);
  const [version, setVersion] = useState(1);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [picker, setPicker] = useState<{
    kind: "image" | "audio" | "video";
    apply: (url: string) => void;
  } | null>(null);
  const [revisionsOpen, setRevisionsOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{
        settings: {
          version: number;
          hasDraftChanges: boolean;
          draftData: SiteSettingsData;
        };
      }>("/api/admin/settings");
      setData(res.settings.draftData);
      setVersion(res.settings.version);
      setHasDraftChanges(res.settings.hasDraftChanges);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(publish: boolean) {
    if (!data) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await adminFetch<{ settings: { version: number } }>(
        "/api/admin/settings",
        {
          method: "PATCH",
          body: JSON.stringify({ version, data }),
        }
      );
      setVersion(res.settings.version);
      if (publish) {
        await adminFetch("/api/admin/settings/publish", { method: "POST" });
        await load();
        setNotice("Global settings published across the entire website!");
      } else {
        setHasDraftChanges(true);
        setNotice("Draft settings saved.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !data) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">
        {error || "Loading settings..."}
      </p>
    );
  }

  const hasLlclNotice = data.copyrightText.includes("Jyoti LLC");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
            Global Settings
          </h1>
          <p className="text-sm text-neutral-600">
            Contact details, header, footer, preloader, background music, and SEO.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRevisionsOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3.5 text-xs font-semibold"
        >
          <History className="h-3.5 w-3.5" /> History
        </button>
      </div>

      {hasDraftChanges && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          You have unpublished draft changes in Settings.
        </div>
      )}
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

      {/* Brand & Logo */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E]">Brand &amp; Logo</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Brand Name</label>
            <input type="text" value={data.brandName} onChange={(e) => setData({ ...data, brandName: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Company Name</label>
            <input type="text" value={data.companyName} onChange={(e) => setData({ ...data, companyName: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-24 rounded-lg border bg-[#FAF7F0] p-1">
            <Image src={data.logoUrl} alt={data.logoAlt} fill sizes="96px" className="object-contain p-1" />
          </div>
          <button
            type="button"
            onClick={() =>
              setPicker({ kind: "image", apply: (url) => setData({ ...data, logoUrl: url }) })
            }
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold"
          >
            <ImageIcon className="h-3.5 w-3.5" /> Change Logo
          </button>
        </div>
      </section>

      {/* Contact & WhatsApp */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
          Contact &amp; WhatsApp (Shared Everywhere)
        </h2>
        <p className="text-xs text-neutral-600">
          Changing these values updates every phone link, WhatsApp order button, footer, FAQ,
          and legal contact card automatically.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Display Phone Number</label>
            <input type="text" value={data.phoneDisplay} onChange={(e) => setData({ ...data, phoneDisplay: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">WhatsApp Number (digits only)</label>
            <input type="text" value={data.whatsappDigits} onChange={(e) => setData({ ...data, whatsappDigits: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Display Email Address</label>
            <input type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
            <p className="text-[11px] text-neutral-500">
              Note: Does not change the Web3Forms recipient inbox (configured by{" "}
              <code className="bg-neutral-100 px-1 rounded">NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY</code>).
            </p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Address</label>
            <input type="text" value={data.address} onChange={(e) => setData({ ...data, address: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold">Default WhatsApp Floating Button Message</label>
          <input type="text" value={data.whatsappDefaultMessage} onChange={(e) => setData({ ...data, whatsappDefaultMessage: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
        </div>
      </section>

      {/* Footer & Copyright */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E]">Footer &amp; Credits</h2>
        {hasLlclNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#C96F05] mt-0.5" />
            <span>
              Notice: Existing copyright mentions <strong>&ldquo;Jyoti LLC&rdquo;</strong>. It
              was preserved during migration for your review — update it below only after
              confirming the legal entity wording.
            </span>
          </div>
        )}
        <textarea
          rows={2}
          value={data.footerDescription}
          onChange={(e) => setData({ ...data, footerDescription: e.target.value })}
          className="w-full rounded-xl border px-3 py-2 text-base sm:text-sm"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Copyright Text</label>
            <input type="text" value={data.copyrightText} onChange={(e) => setData({ ...data, copyrightText: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Developer Credit Name</label>
            <input type="text" value={data.developerName} onChange={(e) => setData({ ...data, developerName: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
        </div>
      </section>

      {/* Preloader & Background Music */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
          Intro Preloader &amp; Background Music
        </h2>
        <div className="flex flex-wrap gap-5">
          <label className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={data.preloaderEnabled}
              onChange={(e) => setData({ ...data, preloaderEnabled: e.target.checked })}
              className="h-5 w-5 accent-[#C96F05]"
            />
            Show Video Preloader
          </label>
          <label className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={data.audioEnabled}
              onChange={(e) => setData({ ...data, audioEnabled: e.target.checked })}
              className="h-5 w-5 accent-[#C96F05]"
            />
            Enable Background Music
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Preloader Title</label>
            <input type="text" value={data.preloaderTitle} onChange={(e) => setData({ ...data, preloaderTitle: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Preloader Subtitle</label>
            <input type="text" value={data.preloaderSubtitle} onChange={(e) => setData({ ...data, preloaderSubtitle: e.target.value })} className="w-full min-h-[44px] rounded-xl border px-3 text-base sm:text-sm" />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() =>
              setPicker({ kind: "video", apply: (url) => setData({ ...data, preloaderVideoUrl: url }) })
            }
            className="min-h-[42px] rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold text-left truncate"
          >
            Video: {data.preloaderVideoUrl}
          </button>
          <button
            type="button"
            onClick={() =>
              setPicker({ kind: "audio", apply: (url) => setData({ ...data, audioTrackUrl: url }) })
            }
            className="min-h-[42px] rounded-xl border border-[#2B1D0E] px-3.5 text-xs font-semibold text-left truncate"
          >
            Audio: {data.audioTrackUrl}
          </button>
        </div>
      </section>

      {/* Per-page SEO */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E]">Per-Page SEO</h2>
        {PUBLIC_PAGE_ROUTES.map((p) => {
          const entry = data.seoByRoute[p.route as PublicPageRoute];
          if (!entry) return null;
          return (
            <details key={p.route} className="rounded-xl border border-neutral-200 overflow-hidden">
              <summary className="flex min-h-[46px] cursor-pointer items-center justify-between bg-[#FAF7F0]/70 px-4 text-sm font-semibold">
                <span>{p.label}</span>
                <span className="font-mono text-[11px] text-neutral-500">{p.path}</span>
              </summary>
              <div className="p-4 space-y-2.5 border-t border-neutral-100">
                <input
                  type="text"
                  value={entry.title}
                  onChange={(e) =>
                    setData({
                      ...data,
                      seoByRoute: {
                        ...data.seoByRoute,
                        [p.route]: { ...entry, title: e.target.value },
                      },
                    })
                  }
                  placeholder="SEO Title"
                  className="w-full min-h-[42px] rounded-xl border px-3 text-base sm:text-sm"
                />
                <textarea
                  rows={2}
                  value={entry.description}
                  onChange={(e) =>
                    setData({
                      ...data,
                      seoByRoute: {
                        ...data.seoByRoute,
                        [p.route]: { ...entry, description: e.target.value },
                      },
                    })
                  }
                  placeholder="Meta Description"
                  className="w-full rounded-xl border px-3 py-2 text-base sm:text-sm"
                />
              </div>
            </details>
          );
        })}
      </section>

      {/* Sticky Action Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7DCC8] bg-white/95 px-3 py-2.5 backdrop-blur-sm lg:left-64"
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-6xl justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => save(false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] bg-white px-4 text-sm font-semibold disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> Publish Settings
          </button>
        </div>
      </div>

      <MediaPickerModal
        open={picker !== null}
        kind={picker?.kind ?? "image"}
        onSelect={(url) => {
          picker?.apply(url);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />

      <RevisionDrawer
        open={revisionsOpen}
        entityType="site_settings"
        entityId="global"
        title="Settings History"
        onRestored={load}
        onClose={() => setRevisionsOpen(false)}
      />
    </div>
  );
}
