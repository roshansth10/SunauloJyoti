"use client";

import Link from "next/link";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-[#FAF9F5]">
      <div className="max-w-md w-full rounded-2xl bg-white p-8 text-center shadow-sm border border-neutral-200">
        <h1 className="font-display text-2xl font-bold text-brand-dark">
          Temporarily Unavailable
        </h1>
        <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
          We couldn&apos;t load the latest content right now. Please try refreshing the page in a moment.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-orange-dark transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/contact"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-brand-dark hover:border-brand-orange hover:text-brand-orange transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
