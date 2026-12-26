"use client";

import { useEffect, useState } from "react";
import { RivePlayer } from "@/components/animation/RivePlayer";
import { AssetPlaceholder } from "./AssetPlaceholder";
import { useFxPrefs } from "./useFxPrefs";

export function RiveSlot({
  src,
  label,
  className,
  fallback,
}: {
  src: string;
  label: string;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const { reducedMotion, lowPower } = useFxPrefs();
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(src, { method: "HEAD" })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) setReady(true);
        else setMissing(true);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (reducedMotion || lowPower || missing || !ready) {
    return (
      fallback ?? (
        <AssetPlaceholder
          label={`PLACEHOLDER · ${label}`}
          hint={`Supply ${src}`}
          className={className}
        />
      )
    );
  }

  return <RivePlayer src={src} className={className} />;
}
