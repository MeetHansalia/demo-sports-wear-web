"use client";

import { useFxPrefs } from "./useFxPrefs";

export function FilmGrain() {
  const { reducedMotion, lowPower } = useFxPrefs();
  if (reducedMotion || lowPower) return null;

  return <div className="fx-grain" aria-hidden="true" />;
}
