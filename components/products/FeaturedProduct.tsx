"use client";

import Image from "next/image";
import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import type { ResolvedProduct, SectionHeadingData } from "@/lib/content/types";

export default function FeaturedProduct({
  heading,
  items,
}: {
  heading: SectionHeadingData;
  items: ResolvedProduct[];
}) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  if (items.length === 0) return null;

  return (
    <section ref={ref} className="bg-white py-12 sm:py-16">
      <div className="container-px mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2
            data-reveal="heading"
            className="opacity-0 font-display text-2xl font-bold text-brand-dark sm:text-3xl lg:text-4xl"
          >
            {heading.title}
          </h2>
          {heading.description && (
            <p
              data-reveal="text"
              className="opacity-0 mt-2 text-sm text-neutral-600 sm:text-base leading-relaxed"
            >
              {heading.description}
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} data-reveal="card" className="opacity-0 h-full">
              <div className="group flex h-full flex-col justify-between rounded-2xl border border-amber-100/90 bg-[#FDF9F0] p-4 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white shadow-xs">
                    <Image
                      src={item.imageUrl}
                      alt={item.altText}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-brand-dark sm:text-xl">
                    {item.title}
                  </h3>
                  <p
                    data-reveal="text"
                    className="opacity-0 mt-2 text-xs text-neutral-600 sm:text-sm leading-relaxed"
                  >
                    {item.shortDescription}
                  </p>
                </div>

                <div className="mt-5">
                  <a
                    href={item.ctaHref}
                    target={item.ctaIsExternal ? "_blank" : undefined}
                    rel={item.ctaIsExternal ? "noopener noreferrer" : undefined}
                    className="inline-block rounded-lg bg-brand-orange px-5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-orange-dark active:scale-95"
                  >
                    {item.ctaLabel}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
