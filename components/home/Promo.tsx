"use client";

import Image from "next/image";
import { useRef } from "react";
import Button from "@/components/ui/Button";
import { useTextReveal } from "@/hooks/useTextReveal";
import type { SharedOfferData } from "@/lib/content/types";

export default function Promo({ offer }: { offer: SharedOfferData }) {
  const sectionRef = useRef<HTMLElement>(null);
  useTextReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-12 sm:py-16 lg:py-20 [&_h1]:opacity-0 [&_h2]:opacity-0 [&_h3]:opacity-0 [&_p]:opacity-0"
    >
      <Image
        src={offer.homeBackgroundImage}
        alt={offer.homeBackgroundAlt || ""}
        aria-hidden={!offer.homeBackgroundAlt}
        fill
        sizes="100vw"
        className="object-cover object-center opacity-70"
      />
      <div className="container-px relative mx-auto max-w-7xl">
        <div className="max-w-lg">
          <p className="font-display text-2xl min-[400px]:text-3xl sm:text-4xl font-bold text-brand-dark">
            {offer.headline}
          </p>
          <p className="mt-2 font-display text-xl min-[400px]:text-2xl sm:text-3xl font-semibold text-brand-dark uppercase">
            {offer.subheadline}
          </p>
          {offer.homeDescription && (
            <p className="mt-3 sm:mt-4 text-sm text-neutral-600 sm:text-base leading-relaxed">
              {offer.homeDescription}
            </p>
          )}
          <div className="mt-6">
            <Button href={offer.homeCtaHref || "/products"}>
              {offer.homeCtaLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
