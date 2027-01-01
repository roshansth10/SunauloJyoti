"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTextReveal } from "@/hooks/useTextReveal";
import type { PaymentPartnersData } from "@/lib/content/types";

export default function PaymentPartners({ data }: { data: PaymentPartnersData }) {
  const sectionRef = useRef<HTMLElement>(null);
  useTextReveal(sectionRef);

  if (!data.partners || data.partners.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-16 sm:py-20 border-t border-neutral-100 [&_h1]:opacity-0 [&_h2]:opacity-0 [&_h3]:opacity-0 [&_p]:opacity-0"
    >
      <div className="pointer-events-none absolute right-0 top-0 w-24 sm:w-36 md:w-44 opacity-25 z-0">
        <Image src="/images/3.png" alt="" width={200} height={200} className="object-contain" />
      </div>
      <div className="pointer-events-none absolute -left-4 bottom-0 w-20 sm:w-28 md:w-32 opacity-15 z-0 rotate-[-20deg]">
        <Image src="/images/6.png" alt="" width={160} height={160} className="object-contain" />
      </div>

      <div className="container-px mx-auto max-w-6xl text-center relative z-10">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1E1E] mb-8 sm:mb-12">
          {data.heading}
        </h2>

        <div className="flex flex-nowrap items-center justify-center gap-3 sm:gap-10 md:gap-14 overflow-hidden">
          {data.partners.map((partner) => (
            <div
              key={`${partner.name}-${partner.src}`}
              className="flex shrink-0 items-center justify-center transition-all hover:scale-105 duration-300"
            >
              <Image
                src={partner.src}
                alt={partner.name}
                width={partner.width}
                height={partner.height}
                className="object-contain w-[60px] sm:w-auto h-8 sm:h-12 md:h-16 max-w-[80px] sm:max-w-[140px] md:max-w-[180px]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
