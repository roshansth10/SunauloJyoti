"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TestimonialsHeroData } from "@/lib/content/types";

gsap.registerPlugin(ScrollTrigger);

export default function TestimonialsHero({ data }: { data: TestimonialsHeroData }) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const imgWrap = imageWrapRef.current;
    if (!root || !imgWrap) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(imgWrap, { autoAlpha: 1, y: 0, scale: 1 });
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        imgWrap,
        { autoAlpha: 0, y: 20, scale: 0.99 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, delay: 0.15, ease: "power3.out" }
      );
    });

    return () => mm.revert();
  }, []);

  if (!data.imageUrl) return null;

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden bg-white py-3">
      <h1 className="sr-only">{data.srTitle || "Customer Testimonials"}</h1>
      <div ref={imageWrapRef} className="w-full will-change-transform">
        <Image
          src={data.imageUrl}
          alt={data.imageAlt}
          width={1440}
          height={840}
          priority
          sizes="100vw"
          className="h-[190px] w-full object-cover sm:h-[300px] lg:h-[420px]"
        />
      </div>
    </section>
  );
}
