"use client";

import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import type { MissionVisionData } from "@/lib/content/types";

export default function MissionVision({ data }: { data: MissionVisionData }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section ref={ref} className="bg-white py-12 sm:py-16 container-px mx-auto max-w-5xl">
      <div className="rounded-2xl sm:rounded-3xl bg-[#FFFDF5] border border-[#F3EDDF] p-5 sm:p-10 lg:p-14">
        <div className="text-center mb-8 sm:mb-12">
          <h2
            data-reveal="heading"
            className="opacity-0 font-display text-2xl min-[380px]:text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E1E1E]"
          >
            {data.heading}
          </h2>
          {data.subtitle && (
            <p
              data-reveal="text"
              className="opacity-0 mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-neutral-600 font-medium max-w-2xl mx-auto leading-relaxed"
            >
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          <div
            data-reveal="card"
            className="opacity-0 rounded-2xl bg-[#DEF2E4] p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm mb-5 sm:mb-6 text-[#2D6A4F]">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="12" cy="12" r="1" />
              </svg>
            </div>
            <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-bold text-[#1E1E1E] mb-3 sm:mb-4">
              {data.visionTitle}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed font-normal">
              {data.visionDescription}
            </p>
          </div>

          <div
            data-reveal="card"
            className="opacity-0 rounded-2xl bg-[#FDE7ED] p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm mb-5 sm:mb-6 text-[#C93B5E]">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E1E1E] mb-4">
              {data.missionTitle}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed font-normal">
              {data.missionDescription}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
