"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import type { ResolvedProduct, SectionHeadingData } from "@/lib/content/types";

gsap.registerPlugin(ScrollTrigger, SplitText);

const HAS_DEVANAGARI = /[\u0900-\u097F]/;

interface ProductsSectionProps {
  heading: SectionHeadingData;
  items: ResolvedProduct[];
  whatsappDigits: string;
}

export default function ProductsSection({
  heading,
  items,
  whatsappDigits,
}: ProductsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  useScrollReveal(sectionRef);

  useEffect(() => {
    const headingEl = headingRef.current;
    const grid = gridRef.current;
    if (!headingEl || !grid) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(headingEl.querySelectorAll("h1, h2, h3, p"), { autoAlpha: 1 });
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const splits: SplitText[] = [];
      const title = headingEl.querySelector<HTMLElement>("h1, h2, h3");
      const paras = gsap.utils.toArray<HTMLElement>(
        headingEl.querySelectorAll("p")
      );
      const headingTrigger = () => ({
        trigger: headingEl,
        start: "top 85%",
        once: true,
      });

      if (title) {
        splits.push(
          SplitText.create(title, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              gsap.set(title, { autoAlpha: 1 });
              return gsap.from(self.words, {
                yPercent: 110,
                duration: 0.9,
                stagger: 0.08,
                ease: "power3.out",
                scrollTrigger: headingTrigger(),
              });
            },
          })
        );
      }

      paras.forEach((p) => {
        if (HAS_DEVANAGARI.test(p.textContent ?? "")) {
          gsap.fromTo(
            p,
            { autoAlpha: 0, y: 14 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              delay: 0.35,
              ease: "power2.out",
              scrollTrigger: headingTrigger(),
            }
          );
        } else {
          splits.push(
            SplitText.create(p, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                gsap.set(p, { autoAlpha: 1 });
                return gsap.from(self.lines, {
                  yPercent: 100,
                  duration: 0.8,
                  delay: 0.45,
                  stagger: 0.1,
                  ease: "power3.out",
                  scrollTrigger: headingTrigger(),
                });
              },
            })
          );
        }
      });

      return () => splits.forEach((s) => s.revert());
    });

    return () => mm.revert();
  }, [heading.title, heading.subtitle, heading.description]);

  if (items.length === 0) return null;

  return (
    <section ref={sectionRef} className="bg-brand-cream/40 py-16 sm:py-20">
      <div className="container-px mx-auto max-w-7xl">
        <div
          ref={headingRef}
          className="[&_h1]:opacity-0 [&_h2]:opacity-0 [&_h3]:opacity-0 [&_p]:opacity-0"
        >
          <SectionHeading
            title={heading.title}
            subtitle={heading.subtitle}
            description={heading.description}
          />
        </div>

        <div
          ref={gridRef}
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((product) => (
            <div key={product.id} data-reveal="card">
              <div className="h-full transition-transform duration-300 ease-out hover:-translate-y-1 [&>*]:h-full">
                <ProductCard
                  image={product.imageUrl}
                  alt={product.altText}
                  title={product.title}
                  description={product.shortDescription}
                  ctaLabel={product.ctaLabel}
                  ctaHref={product.ctaHref}
                  ctaIsExternal={product.ctaIsExternal}
                  whatsappDigits={whatsappDigits}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
