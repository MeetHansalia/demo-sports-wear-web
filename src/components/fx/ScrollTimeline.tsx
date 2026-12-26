"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useFxPrefs } from "./useFxPrefs";

export function ScrollTimeline({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useFxPrefs();

  useGSAP(
    () => {
      if (reducedMotion || !ref.current) return;
      const items = ref.current.querySelectorAll("[data-fx-step]");
      gsap.from(items, {
        opacity: 0,
        y: 24,
        stagger: 0.12,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 78%",
        },
      });
    },
    { scope: ref, dependencies: [reducedMotion] },
  );

  return (
    <div ref={ref} className="relative pl-6 border-l border-[#ccff00]/25">
      {children}
    </div>
  );
}
