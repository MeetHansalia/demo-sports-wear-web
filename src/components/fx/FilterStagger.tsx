"use client";

import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { useFxPrefs } from "./useFxPrefs";

export function FilterStagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useFxPrefs();

  useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;
    const marked = root.querySelectorAll("[data-fx-filter]");
    const targets = marked.length ? marked : root.children;
    if (!targets.length) return;

    const animation = animate(targets, {
      opacity: [0, 1],
      translateY: [8, 0],
      delay: stagger(35),
      duration: 280,
      ease: "outQuad",
    });

    return () => {
      animation.pause();
    };
  }, [reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
