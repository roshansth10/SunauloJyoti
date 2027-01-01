"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Edit3, Eye } from "lucide-react";
import { adminFetch } from "@/lib/admin/client";

interface PageSummary {
  route: string;
  path: string;
  label: string;
  description: string;
  sectionCount: number;
  hasDraftChanges: boolean;
  updatedAt: string | null;
}

export default function AdminPagesListPage() {
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<{ pages: PageSummary[] }>("/api/admin/pages")
      .then((res) => setPages(res.pages))
      .catch((err) => setError(err.message || "Could not load pages."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
          Pages
        </h1>
        <p className="text-sm text-neutral-600">
          Edit headings, Nepali subtitles, images, buttons, visibility, and section order for
          every public page.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-neutral-500">Loading pages...</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {pages.map((p) => (
            <div
              key={p.route}
              className="rounded-2xl border border-[#E7DCC8] bg-white p-4 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-[#2B1D0E]">
                    {p.label}
                  </h2>
                  <span className="rounded bg-[#FAF7F0] px-1.5 py-0.5 font-mono text-[11px] text-neutral-600">
                    {p.path}
                  </span>
                  {p.hasDraftChanges && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-[#8A4A00]">
                      Draft edits
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">{p.description}</p>
                <p className="text-[11px] text-neutral-500">
                  {p.sectionCount} editable section{p.sectionCount === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/pages/${p.route}`}
                  className="inline-flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#2B1D0E] px-4 text-xs font-semibold text-white hover:bg-[#3f2b16]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit Page
                </Link>
                <Link
                  href={`/admin/preview/${p.route}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E7DCC8] bg-white px-3.5 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
