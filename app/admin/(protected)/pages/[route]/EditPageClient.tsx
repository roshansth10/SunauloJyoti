"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  History,
  Save,
  Send,
} from "lucide-react";
import { adminFetch, AdminApiError } from "@/lib/admin/client";
import { PUBLIC_PAGE_ROUTES } from "@/lib/content/types";
import PageSectionEditor from "@/components/admin/PageSectionEditor";
import RevisionDrawer from "@/components/admin/RevisionDrawer";

interface SectionRow {
  id: string;
  pageRoute: string;
  sectionKey: string;
  label: string;
  displayOrder: number;
  draftVisible: boolean;
  publishedVisible: boolean;
  draftData: Record<string, unknown>;
  status: "draft" | "published";
  version: number;
  hasDraftChanges: boolean;
}

export default function AdminEditPageRoute() {
  const params = useParams<{ route: string }>();
  const route = params?.route ?? "home";
  const pageMeta = PUBLIC_PAGE_ROUTES.find((r) => r.route === route);

  const [sections, setSections] = useState<SectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const [historySection, setHistorySection] = useState<SectionRow | null>(null);
  const [dirtyIds, setDirtyIds] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{ sections: SectionRow[] }>(
        `/api/admin/pages/${route}`
      );
      setSections(res.sections);
      setDirtyIds({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load page.");
    } finally {
      setLoading(false);
    }
  }, [route]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const hasDirty = Object.values(dirtyIds).some(Boolean);
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!hasDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirtyIds]);

  function updateSectionLocal(
    id: string,
    patch: Partial<Pick<SectionRow, "draftVisible" | "draftData">>
  ) {
    setDirtyIds((prev) => ({ ...prev, [id]: true }));
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  async function saveSection(sec: SectionRow): Promise<boolean> {
    setSavingId(sec.id);
    setError("");
    setNotice("");
    try {
      const res = await adminFetch<{ section: SectionRow }>(
        `/api/admin/pages/${route}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            sectionId: sec.id,
            version: sec.version,
            draftVisible: sec.draftVisible,
            draftData: sec.draftData,
          }),
        }
      );
      setSections((prev) =>
        prev.map((s) => (s.id === sec.id ? res.section : s))
      );
      setDirtyIds((prev) => ({ ...prev, [sec.id]: false }));
      setNotice(`Saved draft for "${sec.label}".`);
      return true;
    } catch (err) {
      if (err instanceof AdminApiError && err.conflict) {
        setError(`${err.message} Click Reload to fetch the latest version.`);
      } else {
        setError(err instanceof Error ? err.message : "Could not save section.");
      }
      return false;
    } finally {
      setSavingId(null);
    }
  }

  async function publishSection(sec: SectionRow) {
    const saved = await saveSection(sec);
    if (!saved) return;
    try {
      await adminFetch(`/api/admin/pages/${route}/publish`, {
        method: "POST",
        body: JSON.stringify({ sectionId: sec.id }),
      });
      await load();
      setNotice(`Published "${sec.label}" live!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish section.");
    }
  }

  async function publishAll() {
    setPublishingAll(true);
    setError("");
    setNotice("");
    try {
      for (const sec of sections) {
        if (dirtyIds[sec.id]) {
          const ok = await saveSection(sec);
          if (!ok) {
            setPublishingAll(false);
            return;
          }
        }
      }
      await adminFetch(`/api/admin/pages/${route}/publish`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      await load();
      setNotice(`All sections on ${pageMeta?.label ?? route} published live!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish page.");
    } finally {
      setPublishingAll(false);
    }
  }

  async function moveSection(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(copy);
    try {
      await adminFetch(`/api/admin/pages/${route}/reorder`, {
        method: "POST",
        body: JSON.stringify({ ids: copy.map((s) => s.id) }),
      });
      setNotice("Section order updated live.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reorder sections.");
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/pages"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7DCC8] bg-white"
            aria-label="Back to pages"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#2B1D0E]">
              {pageMeta?.label ?? route}
            </h1>
            <p className="text-xs text-neutral-600">{pageMeta?.path}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/preview/${route}`}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3.5 text-xs font-semibold text-[#2B1D0E]"
          >
            <Eye className="h-3.5 w-3.5" /> Preview Draft
          </Link>
          <button
            type="button"
            onClick={publishAll}
            disabled={publishingAll}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white hover:bg-[#a85b04] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{publishingAll ? "Publishing..." : "Publish All"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={load} className="shrink-0 underline text-xs font-semibold">
            Reload
          </button>
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-neutral-500">Loading sections...</p>
      ) : (
        <div className="space-y-4">
          {sections.map((sec, idx) => (
            <section
              key={sec.id}
              className="rounded-2xl border border-[#E7DCC8] bg-white overflow-hidden shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DCC8] bg-[#FAF7F0] px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-[#2B1D0E]">
                    {sec.label}
                  </h2>
                  {sec.hasDraftChanges && (
                    <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-[#7A3F00]">
                      Draft edits
                    </span>
                  )}
                  {dirtyIds[sec.id] && (
                    <span className="rounded-full bg-[#2B1D0E] px-2 py-0.5 text-[10px] font-bold text-white">
                      Unsaved
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={sec.draftVisible}
                      onChange={(e) =>
                        updateSectionLocal(sec.id, { draftVisible: e.target.checked })
                      }
                      className="accent-[#C96F05]"
                    />
                    Visible
                  </label>
                  {sections.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${sec.label} up`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 bg-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sections.length - 1}
                        aria-label={`Move ${sec.label} down`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 bg-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setHistorySection(sec)}
                    aria-label={`History for ${sec.label}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 bg-white text-neutral-700"
                  >
                    <History className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <PageSectionEditor
                  sectionId={sec.id}
                  data={sec.draftData}
                  onChange={(nextData) => updateSectionLocal(sec.id, { draftData: nextData })}
                />

                <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-3">
                  <button
                    type="button"
                    onClick={() => saveSection(sec)}
                    disabled={savingId === sec.id}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2B1D0E] bg-white px-4 text-xs font-semibold text-[#2B1D0E] hover:bg-[#FAF7F0] disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingId === sec.id ? "Saving..." : "Save Draft"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => publishSection(sec)}
                    disabled={savingId === sec.id}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C96F05] px-4 text-xs font-semibold text-white hover:bg-[#a85b04] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Publish Section</span>
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {historySection && (
        <RevisionDrawer
          open={true}
          entityType="page_section"
          entityId={historySection.id}
          title={`${historySection.label} History`}
          onRestored={load}
          onClose={() => setHistorySection(null)}
        />
      )}
    </div>
  );
}
