"use client";

import { useEffect, useState } from "react";

export interface FxPrefs {
  reducedMotion: boolean;
  coarsePointer: boolean;
  lowPower: boolean;
  compact: boolean;
}

const DEFAULT_PREFS: FxPrefs = {
  reducedMotion: false,
  coarsePointer: false,
  lowPower: false,
  compact: false,
};

function readPrefs(): FxPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const compact = window.matchMedia("(max-width: 768px)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowPower =
    (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
    (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4);

  return { reducedMotion, coarsePointer, lowPower, compact };
}

export function useFxPrefs(): FxPrefs {
  const [prefs, setPrefs] = useState<FxPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    const update = () => setPrefs(readPrefs());
    update();

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    const width = window.matchMedia("(max-width: 768px)");

    motion.addEventListener("change", update);
    pointer.addEventListener("change", update);
    width.addEventListener("change", update);

    return () => {
      motion.removeEventListener("change", update);
      pointer.removeEventListener("change", update);
      width.removeEventListener("change", update);
    };
  }, []);

  return prefs;
}

export function isCalmRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return pathname === "/checkout" || pathname.startsWith("/checkout/");
}
