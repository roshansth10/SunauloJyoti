"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import type {
  CategorySummary,
  ResolvedProduct,
  SectionHeadingData,
} from "@/lib/content/types";

type ProductTileProps = {
  product: ResolvedProduct;
  sizes: string;
  className?: string;
};

function ProductTile({ product, sizes, className = "" }: ProductTileProps) {
  const [expanded, setExpanded] = useState(false);
  const fullText = product.longDescription
    ? `${product.shortDescription}${product.shortDescription ? "\n\n" : ""}${product.longDescription}`
    : product.shortDescription;
  const needsExpand =
    fullText.length > 82 || Boolean(product.longDescription?.trim());

  return (
    <div
      className={`group flex flex-col justify-between rounded-xl border border-neutral-200/80 bg-white p-3 sm:p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-brand-orange/40 hover:shadow-md ${className}`}
    >
      <div className="flex flex-1 flex-col">
        {/* Product packet image container */}
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-white p-2">
          <Image
            src={product.imageUrl}
            alt={product.altText}
            fill
            sizes={sizes}
            className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Title & 2-line description preview */}
        <div className="mt-3 flex flex-1 flex-col items-center text-center">
          <h3 className="font-display text-sm font-semibold text-brand-dark sm:text-base line-clamp-1">
            {product.title}
          </h3>
          {fullText && (
            <div className="mt-1.5 w-full">
              <p
                id={`desc-${product.id}`}
                className={`text-xs leading-relaxed text-neutral-500 whitespace-pre-line ${
                  expanded ? "" : "line-clamp-2"
                }`}
              >
                {fullText}
              </p>
              {needsExpand && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`desc-${product.id}`}
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-1 inline-flex items-center text-[11px] font-semibold text-brand-orange hover:text-brand-orange-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange"
                >
                  {expanded ? "Show less" : "Read more"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Aligned Order button */}
      <a
        href={product.ctaHref}
        target={product.ctaIsExternal ? "_blank" : undefined}
        rel={product.ctaIsExternal ? "noopener noreferrer" : undefined}
        className="mt-3 flex w-full min-h-[44px] items-center justify-center rounded-lg bg-brand-orange px-2 py-2 text-center text-xs font-semibold text-white shadow-sm transition-all hover:bg-brand-orange-dark active:scale-95 sm:min-h-0"
      >
        {product.ctaLabel}
      </a>
    </div>
  );
}

interface CategoriesProps {
  heading: SectionHeadingData;
  categories: CategorySummary[];
  products: ResolvedProduct[];
}

export default function Categories({
  heading,
  categories,
  products,
}: CategoriesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const trackRef = useRef<HTMLDivElement>(null);
  useReveal(sectionRef);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Derive "All" strictly in the UI — never stored in the database
  const filterPills = useMemo(
    () => ["All", ...categories.map((c) => c.name)],
    [categories]
  );

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") return products;
    return products.filter((p) => p.categoryName === selectedCategory);
  }, [selectedCategory, products]);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanScrollLeft(track.scrollLeft > 4);
    setCanScrollRight(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const raf = requestAnimationFrame(updateArrows);
    const timer = window.setTimeout(updateArrows, 300);
    const track = trackRef.current;
    const ro = track ? new ResizeObserver(updateArrows) : null;
    if (track && ro) ro.observe(track);
    window.addEventListener("resize", updateArrows);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro?.disconnect();
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, filteredProducts.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth * 0.85,
      behavior: "smooth",
    });
  };

  return (
    <section ref={sectionRef} className="bg-white py-12 sm:py-16">
      <div className="container-px mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              data-reveal="heading"
              className="opacity-0 font-display text-2xl font-bold text-brand-dark sm:text-3xl lg:text-4xl"
            >
              {heading.title}
            </h2>
            {heading.subtitle && (
              <p data-reveal="text" className="opacity-0 mt-1 text-sm text-neutral-500">
                {heading.subtitle}
              </p>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-2 sm:pt-0">
            {filterPills.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-brand-orange text-white shadow-sm"
                    : "border border-black/10 bg-brand-cream/40 text-neutral-700 hover:border-brand-orange hover:text-brand-orange"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div data-reveal="card" className="opacity-0">
          {filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-[#FAF9F5] p-8 text-center text-sm text-neutral-600">
              No products are currently available in this category.
            </div>
          ) : (
            <div className="relative mt-8">
              <button
                type="button"
                onClick={() => scrollByPage(-1)}
                aria-label="Scroll products left"
                className={`absolute left-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-brand-dark shadow-md transition-opacity hover:text-brand-orange sm:h-10 sm:w-10 ${
                  canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => scrollByPage(1)}
                aria-label="Scroll products right"
                className={`absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-brand-dark shadow-md transition-opacity hover:text-brand-orange sm:h-10 sm:w-10 ${
                  canScrollRight ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <div
                ref={trackRef}
                onScroll={updateArrows}
                tabIndex={0}
                role="region"
                aria-label="Product categories"
                className="no-scrollbar -mx-4 flex items-stretch snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-1 scroll-smooth min-[420px]:-mx-6 min-[420px]:scroll-px-6 min-[420px]:px-6 sm:mx-0 sm:scroll-px-0 sm:px-0 sm:gap-5 lg:gap-6"
              >
                {filteredProducts.map((product) => (
                  <ProductTile
                    key={product.id}
                    product={product}
                    sizes="(min-width: 1024px) 20vw, (min-width: 768px) 31vw, (min-width: 640px) 38vw, (min-width: 480px) 46vw, 62vw"
                    className="w-[62%] shrink-0 snap-start min-[480px]:w-[46%] sm:w-[38%] md:w-[31%] lg:w-[calc((100%-6rem)/5)]"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
