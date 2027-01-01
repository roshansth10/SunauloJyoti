"use client";

import Image from "next/image";
import { useRef } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useTextReveal } from "@/hooks/useTextReveal";
import type { LifestyleData } from "@/lib/content/types";

export default function Lifestyle({ data }: { data: LifestyleData }) {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef);
  useTextReveal(sectionRef);

  if (!data.imageUrl) return null;

  return (
    <section
      ref={sectionRef}
      className="bg-brand-cream/40 py-16 sm:py-20 [&_h1]:opacity-0 [&_h2]:opacity-0 [&_h3]:opacity-0 [&_p]:opacity-0"
    >
      <div className="container-px mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-xl2">
          <div
            data-reveal="image"
            className="relative aspect-[16/9] w-full sm:aspect-[21/9]"
          >
            <Image
              src={data.imageUrl}
              alt={data.imageAlt}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
