"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProductionProcessData } from "@/lib/content/types";

gsap.registerPlugin(ScrollTrigger);

type Pt = { x: number; y: number };

function posWithin(el: HTMLElement, root: HTMLElement): Pt {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

function buildPath(pts: Pt[]) {
  if (pts.length === 0) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    d += ` C ${a.x + dx * 0.9} ${a.y + dy * 0.18}, ${b.x} ${b.y - dy * 0.35}, ${b.x} ${b.y}`;
  }
  return d;
}

export default function ProductionProcess({ data }: { data: ProductionProcessData }) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const revealRef = useRef<SVGPathElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const progressRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);

  const steps = useMemo(() => data.steps ?? [], [data.steps]);
  const stepsKey = useMemo(
    () => steps.map((s) => `${s.id}:${s.title}:${s.description.length}`).join("|"),
    [steps]
  );

  useEffect(() => {
    circleRefs.current = circleRefs.current.slice(0, steps.length);
  }, [steps.length]);

  useEffect(() => {
    const container = stepsRef.current;
    const svg = svgRef.current;
    const reveal = revealRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    const dot = dotRef.current;
    const home = homeRef.current;
    const circles = circleRefs.current
      .slice(0, steps.length)
      .filter((el): el is HTMLDivElement => el !== null);

    if (
      !container ||
      !svg ||
      !reveal ||
      !track ||
      !progress ||
      !dot ||
      !home ||
      circles.length === 0
    ) {
      return;
    }

    let len = 1;
    let thresholds: number[] = [];
    const state = { p: 0 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const placeDot = (p: number) => {
      if (len <= 0) return;
      const pt = reveal.getPointAtLength(Math.min(len, Math.max(0, len * p)));
      gsap.set(dot, { x: pt.x, y: pt.y });
    };

    const progressAtY = (y: number) => {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (reveal.getPointAtLength(len * mid).y < y) lo = mid;
        else hi = mid;
      }
      return hi;
    };

    const rebuild = () => {
      const W = container.clientWidth;
      const H = container.clientHeight;
      if (W <= 0 || H <= 0) return;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

      const pts: Pt[] = circles.map((el) => {
        const o = posWithin(el, container);
        return { x: o.x + el.offsetWidth / 2, y: o.y + el.offsetHeight / 2 };
      });
      const h = posWithin(home, container);
      pts.push({ x: h.x + home.offsetWidth / 2, y: h.y });

      const d = buildPath(pts);
      reveal.setAttribute("d", d);
      track.setAttribute("d", d);
      progress.setAttribute("d", d);

      len = Math.max(1, reveal.getTotalLength());
      gsap.set(reveal, {
        strokeDasharray: len,
        strokeDashoffset: reduceMotion ? 0 : len * (1 - state.p),
      });

      thresholds = circles.map((el) => {
        const o = posWithin(el, container);
        return Math.max(progressAtY(o.y + el.offsetHeight * 0.15), 0.002);
      });

      placeDot(state.p);
    };

    rebuild();

    const ro = new ResizeObserver(() => {
      rebuild();
      ScrollTrigger.refresh();
    });
    ro.observe(container);

    if (reduceMotion) {
      gsap.set(dot, { autoAlpha: 0 });
      gsap.set(circles, { autoAlpha: 1 });
      window.addEventListener("resize", rebuild);
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", rebuild);
      };
    }

    const shown = circles.map(() => false);

    const ctx = gsap.context(() => {
      const fades = circles.map((el) =>
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 24, scale: 0.9 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: "power2.out",
            paused: true,
          }
        )
      );

      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: () => (window.innerWidth < 640 ? "top 80%" : "top 55%"),
          end: () => (window.innerWidth < 640 ? "bottom 60%" : "bottom 75%"),
          scrub: window.innerWidth < 640 ? 2.2 : 1.5,
        },
        onUpdate: () => {
          gsap.set(reveal, { strokeDashoffset: len * (1 - state.p) });
          placeDot(state.p);

          fades.forEach((tween, i) => {
            const reached = state.p >= thresholds[i];
            if (reached !== shown[i]) {
              shown[i] = reached;
              if (reached) tween.play();
              else tween.reverse();
            }
          });
        },
      });
    }, container);

    ScrollTrigger.addEventListener("refresh", rebuild);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ro.disconnect();
      ScrollTrigger.removeEventListener("refresh", rebuild);
      ctx.revert();
    };
  }, [steps.length, stepsKey]);

  if (steps.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="pointer-events-none absolute left-0 top-[4%] w-16 sm:w-28 md:w-48 lg:w-56 opacity-30 md:opacity-90 z-0">
        <Image
          src="/images/crop4.png"
          alt=""
          width={300}
          height={450}
          className="object-contain object-left-top"
        />
      </div>

      <div className="pointer-events-none absolute left-0 top-[38%] w-16 sm:w-28 md:w-44 lg:w-52 opacity-30 md:opacity-90 z-0">
        <Image
          src="/images/crop5.png"
          alt=""
          width={304}
          height={425}
          className="object-contain object-left-center"
        />
      </div>

      <div className="pointer-events-none absolute right-0 top-[22%] w-20 sm:w-32 md:w-56 lg:w-64 opacity-30 md:opacity-90 z-0">
        <Image
          src="/images/crop3.png"
          alt=""
          width={80}
          height={100}
          className="object-contain object-right-center"
        />
      </div>

      <div className="container-px mx-auto max-w-5xl relative z-10">
        <div className="text-center mb-12 sm:mb-20 md:mb-24">
          <h2 className="font-display text-2xl min-[380px]:text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E1E1E]">
            {data.heading}
          </h2>
          {data.subtitle && (
            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-neutral-500 font-medium max-w-xl mx-auto">
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="relative" ref={stepsRef}>
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 800 1450"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <mask
                id="process-path-reveal"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="100%"
                height="100%"
              >
                <path
                  ref={revealRef}
                  stroke="#fff"
                  strokeWidth="24"
                  strokeLinecap="round"
                  fill="none"
                />
              </mask>
            </defs>

            <path
              ref={trackRef}
              stroke="#D3C7B5"
              strokeWidth="2"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />

            <g mask="url(#process-path-reveal)">
              <path
                ref={progressRef}
                stroke="#E08A12"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

          <div
            ref={dotRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 -ml-1.5 -mt-1.5 h-3 w-3 sm:-ml-2 sm:-mt-2 sm:h-4 sm:w-4 rounded-full bg-[#E08A12] shadow-[0_0_0_3px_rgba(224,138,18,0.25),0_0_12px_3px_rgba(224,138,18,0.45)] sm:shadow-[0_0_0_4px_rgba(224,138,18,0.25),0_0_16px_4px_rgba(224,138,18,0.45)]"
          />

          <div className="flex flex-col gap-8 sm:gap-16 md:gap-24 relative z-10">
            {steps.map((step, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div key={step.id || `${step.title}-${idx}`} className="flex flex-col items-center">
                  <div
                    className={`w-full flex items-center justify-between gap-3 sm:gap-8 md:gap-10 ${
                      isLeft ? "flex-row" : "flex-row-reverse"
                    }`}
                  >
                    <div
                      ref={(el) => {
                        circleRefs.current[idx] = el;
                      }}
                      className="w-1/2 flex justify-center opacity-0"
                    >
                      <div className="relative w-28 h-28 min-[400px]:w-36 min-[400px]:h-36 sm:w-52 sm:h-52 md:w-60 md:h-60 rounded-full overflow-hidden shadow-md border-4 border-white ring-1 ring-black/5 group flex-shrink-0 transition-transform duration-500 hover:scale-105">
                        <Image
                          src={step.imageUrl}
                          alt={step.imageAlt || step.title}
                          fill
                          sizes="(min-width: 768px) 240px, (min-width: 400px) 144px, 112px"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      </div>
                    </div>

                    <div
                      className={`w-1/2 rounded-lg bg-white/75 py-1 sm:bg-transparent sm:py-0 ${
                        isLeft ? "text-left pl-1 sm:pl-4" : "text-left pr-1 sm:pr-4"
                      }`}
                    >
                      <span className="inline-block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-brand-orange mb-1">
                        Step {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-base sm:text-xl font-bold text-[#1E1E1E] leading-snug">
                        {step.title}
                      </h3>
                      <p className="mt-1 sm:mt-2 text-[13px] sm:text-sm text-neutral-600 leading-relaxed max-w-xs">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-col items-center justify-center pt-4 md:pt-8">
              <div
                ref={homeRef}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#A8947C] bg-[#FAF8F5] flex flex-col items-center justify-center shadow-sm text-[#7C6853]"
              >
                <svg
                  className="w-8 h-8 sm:w-9 sm:h-9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 00-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              </div>
              <span className="mt-3 font-display text-xs sm:text-sm font-bold tracking-widest text-[#7C6853] uppercase">
                {data.endBadgeLabel || "HOME"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
