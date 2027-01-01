"use client";

import { useState } from "react";
import RichTextRenderer from "@/components/shared/RichTextRenderer";
import type { ResolvedFaqGroup } from "@/lib/content/types";

export default function FaqAccordion({ sections }: { sections: ResolvedFaqGroup[] }) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (sections.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
        No frequently asked questions are published yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      {sections.map((section) => (
        <section key={section.id} className="flex flex-col gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-dark pb-2 border-b border-black/10">
            {section.title}
          </h2>
          <div className="flex flex-col gap-3">
            {section.items.map((item) => {
              const isOpen = !!openItems[item.id];

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-neutral-200/80 bg-white transition-all duration-200 hover:border-brand-orange/40 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                    id={`faq-question-${item.id}`}
                    className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left font-display text-base sm:text-lg font-semibold text-brand-dark transition-colors hover:text-brand-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
                  >
                    <span>{item.question}</span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-transform duration-300 ${
                        isOpen ? "rotate-180 bg-brand-cream text-brand-orange" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-answer-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-question-${item.id}`}
                      className="border-t border-neutral-100 px-4 sm:px-5 pb-5 pt-3 text-sm sm:text-base leading-relaxed text-neutral-700 bg-neutral-50/40"
                    >
                      <RichTextRenderer blocks={item.blocks} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
