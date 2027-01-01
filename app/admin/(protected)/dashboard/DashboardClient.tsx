"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  FileEdit,
  Package,
  Plus,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/client";

interface DashboardData {
  counts: {
    totalProducts: number;
    publishedProducts: number;
    draftProducts: number;
    archivedProducts: number;
    unpublishedDraftEdits: number;
    testimonialsCount: number;
    faqItemsCount: number;
  };
  recentRevisions: {
    id: string;
    entityType: string;
    entityId: string;
    action: string;
    version: number;
    summary: string;
    createdAt: string;
  }[];
  notices: string[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<DashboardData>("/api/admin/dashboard")
      .then(setData)
      .catch((err) => setError(err.message || "Could not load dashboard."));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Primary Phone Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D0E]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage Sunaulo Jyoti products, offers, pages, and site settings.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex gap-2.5">
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#C96F05] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#a85b04] transition-colors"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/admin/pages/home"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2B1D0E] bg-white px-4 py-2.5 text-sm font-semibold text-[#2B1D0E] hover:bg-[#FAF7F0] transition-colors"
          >
            <FileEdit className="h-4 w-4 shrink-0" />
            <span>Edit Homepage</span>
          </Link>
        </div>
      </div>

      {/* Review Notices */}
      {data?.notices && data.notices.length > 0 && (
        <div className="space-y-2">
          {data.notices.map((note, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#C96F05] mt-0.5" />
              <div className="flex-1 min-w-0">
                <p>{note}</p>
                <Link
                  href="/admin/settings"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#C96F05] hover:underline"
                >
                  Open Settings <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Real Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Published Products", value: data?.counts.publishedProducts, tone: "text-emerald-800" },
          { label: "Draft Products", value: data?.counts.draftProducts, tone: "text-[#C96F05]" },
          { label: "Pending Draft Edits", value: data?.counts.unpublishedDraftEdits, tone: "text-[#2B1D0E]" },
          { label: "Archived Products", value: data?.counts.archivedProducts, tone: "text-neutral-600" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5 shadow-xs"
          >
            <p className="text-xs font-medium text-neutral-600">{stat.label}</p>
            <p className={`mt-2 font-display text-3xl font-bold ${stat.tone}`}>
              {data ? stat.value : "—"}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Sections */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/products"
          className="flex items-center justify-between rounded-2xl border border-[#E7DCC8] bg-white p-4 hover:border-[#C96F05] transition-colors"
        >
          <div className="flex items-center gap-3">
            <Package className="h-5 w-5 text-[#C96F05]" />
            <div>
              <p className="text-sm font-bold text-[#2B1D0E]">All Products</p>
              <p className="text-xs text-neutral-600">
                {data ? `${data.counts.totalProducts} master records` : "Loading..."}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400" />
        </Link>
        <Link
          href="/admin/promotions"
          className="flex items-center justify-between rounded-2xl border border-[#E7DCC8] bg-white p-4 hover:border-[#C96F05] transition-colors"
        >
          <div>
            <p className="text-sm font-bold text-[#2B1D0E]">Offers &amp; New Arrival</p>
            <p className="text-xs text-neutral-600">Shared 20% offer &amp; banner</p>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400" />
        </Link>
        <Link
          href="/admin/settings"
          className="flex items-center justify-between rounded-2xl border border-[#E7DCC8] bg-white p-4 hover:border-[#C96F05] transition-colors"
        >
          <div>
            <p className="text-sm font-bold text-[#2B1D0E]">Contact &amp; Audio</p>
            <p className="text-xs text-neutral-600">Phone, WhatsApp, SEO &amp; music</p>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400" />
        </Link>
      </div>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-white p-4 sm:p-5">
        <h2 className="font-display text-lg font-bold text-[#2B1D0E] mb-3">
          Recently Changed Content
        </h2>
        {!data ? (
          <p className="text-sm text-neutral-500 py-4">Loading recent updates...</p>
        ) : data.recentRevisions.length === 0 ? (
          <p className="text-sm text-neutral-500 py-4">
            No edits recorded yet. Changes you save or publish will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {data.recentRevisions.map((rev) => (
              <li key={rev.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#2B1D0E] truncate">{rev.summary}</p>
                  <p className="text-[11px] text-neutral-500 uppercase tracking-wide">
                    {rev.entityType.replace("_", " ")} · {rev.action.replace(/_/g, " ")} · v{rev.version}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-neutral-500">
                  {new Date(rev.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
