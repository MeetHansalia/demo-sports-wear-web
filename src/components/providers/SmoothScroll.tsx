"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";

gsap.registerPlugin(ScrollTrigger);

function LenisScrollSync() {
  const pathname = usePathname();
  const lenis = useLenis(ScrollTrigger.update);

  useEffect(() => {
    lenis?.reset();
    ScrollTrigger.refresh();
  }, [lenis, pathname]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.1,
        anchors: true,
        autoToggle: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        respectReducedMotion: true,
      }}
    >
      <Suspense fallback={null}>
        <LenisScrollSync />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
