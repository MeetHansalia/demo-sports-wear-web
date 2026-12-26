"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { AssetPlaceholder } from "./AssetPlaceholder";
import { useFxPrefs } from "./useFxPrefs";

const HeroCanvas = lazy(() => import("./HeroCanvas"));

export function ProductViewer({
  slug,
  image,
  name,
}: {
  slug: string;
  image: string;
  name: string;
}) {
  const { reducedMotion, lowPower, compact } = useFxPrefs();
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const [modelSrc, setModelSrc] = useState<string | null>(null);
  const productSrc = `/models/products/${slug}.glb`;

  useEffect(() => {
    let cancelled = false;
    fetch(productSrc, { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setModelSrc(res.ok ? productSrc : null);
      })
      .catch(() => {
        if (!cancelled) setModelSrc(null);
      });
    return () => {
      cancelled = true;
    };
  }, [productSrc]);

  const can3d = Boolean(modelSrc) && !reducedMotion && !lowPower && !compact;

  // Hide the 360 / 3D block until a product GLB is on disk.
  if (!modelSrc) return null;

  return (
    <div className="mt-4 space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("photo")}
          className={`px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] border ${
            mode === "photo" ? "border-[#ccff00] text-[#ccff00]" : "border-[#ccff00]/20 text-[#9aa394]"
          }`}
        >
          Photo zoom
        </button>
        <button
          type="button"
          onClick={() => setMode("3d")}
          className={`px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] border ${
            mode === "3d" ? "border-[#ccff00] text-[#ccff00]" : "border-[#ccff00]/20 text-[#9aa394]"
          }`}
        >
          360 / 3D
        </button>
      </div>
      {mode === "3d" &&
        (can3d && modelSrc ? (
          <Suspense
            fallback={
              <AssetPlaceholder
                label="LOADING · 3D PRODUCT"
                hint="Lazy-loading the studio viewer."
                className="h-[280px]"
              />
            }
          >
            <HeroCanvas src={modelSrc} />
          </Suspense>
        ) : (
          <div className="relative overflow-hidden border border-[#ccff00]/20">
            <img src={image} alt={name} className="h-[280px] w-full object-cover object-top opacity-70" />
          </div>
        ))}
    </div>
  );
}
