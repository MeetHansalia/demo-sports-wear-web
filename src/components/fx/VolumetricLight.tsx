"use client";

import { useFxPrefs } from "./useFxPrefs";

export function VolumetricLight() {
  const { reducedMotion, compact } = useFxPrefs();
  if (reducedMotion) return null;

  return (
    <div className="fx-volume" aria-hidden="true">
      <span className="fx-volume-beam fx-volume-beam-a" />
      {!compact && <span className="fx-volume-beam fx-volume-beam-b" />}
    </div>
  );
}
