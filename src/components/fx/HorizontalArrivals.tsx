"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxPrefs } from "./useFxPrefs";

export function HorizontalArrivals({ children }: { children: React.ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, compact } = useFxPrefs();
  const native = reducedMotion || compact;

  useGSAP(
    () => {
      if (native) return;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          end: () => `+=${distance() + 120}`,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        ScrollTrigger.refresh();
      };
    },
    { scope: sectionRef, dependencies: [native] },
  );

  if (native) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory">
        {children}
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="overflow-hidden">
      <div ref={trackRef} className="flex w-max gap-6 will-change-transform">
        {children}
      </div>
    </div>
  );
}
