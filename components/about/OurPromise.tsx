"use client";

import { useRef } from "react";
import Image from "next/image";
import { useReveal } from "@/hooks/useReveal";
import type { OurPromiseData } from "@/lib/content/types";

export default function OurPromise({ data }: { data: OurPromiseData }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} className="bg-white py-12 sm:py-20 lg:py-24 overflow-x-clip">
      <div className="container-px mx-auto max-w-4xl flex flex-col items-center text-center">
        <h2
          data-reveal="heading"
          className="opacity-0 font-display text-2xl min-[380px]:text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E1E1E] mb-6 sm:mb-10"
        >
          {data.heading}
        </h2>

        {data.imageUrl && (
          <div
            data-reveal="image"
            className="opacity-0 relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden shadow-md border border-neutral-100 mb-6 sm:mb-10 group"
          >
            <Image
              src={data.imageUrl}
              alt={data.imageAlt}
              fill
              sizes="(min-width: 1024px) 896px, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        )}

        <div className="flex flex-col gap-4 sm:gap-6 max-w-3xl text-neutral-600 font-normal text-xs sm:text-sm md:text-base leading-relaxed">
          {data.paragraphs.map((paragraph, idx) => (
            <p key={idx} data-reveal="text" className="opacity-0">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
