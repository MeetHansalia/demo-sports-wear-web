"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { AssetPlaceholder } from "./AssetPlaceholder";
import { useFxPrefs } from "./useFxPrefs";

const HeroCanvas = lazy(() => import("./HeroCanvas"));

const MODEL_SRC = "/models/hero-athlete.glb";

export function HeroStage() {
  const { reducedMotion, lowPower, compact } = useFxPrefs();
  const [hasModel, setHasModel] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(MODEL_SRC, { method: "HEAD" })
      .then((res) => {
        if (!cancelled) setHasModel(res.ok);
      })
      .catch(() => {
        if (!cancelled) setHasModel(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const light = reducedMotion || lowPower || compact || !hasModel;

  return (
    <section className="relative border-y border-[#ccff00]/15 bg-[#070807]" aria-label="3D athlete stage">
      <div className="wf-container py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-3">
          <p className="wf-kicker text-[#ccff00]">Studio Stage</p>
          <h2 className="text-3xl sm:text-5xl text-[#f3f4ee]">Athlete of 2050</h2>
          <p className="text-sm text-[#9aa394] max-w-md leading-relaxed">
            Full-screen 3D product stage. Scroll rotates the model when a Draco GLB is present.
          </p>
        </div>
        <div className="lg:col-span-7 min-h-[280px] lg:min-h-[420px]">
          {light ? (
            <AssetPlaceholder
              label="PLACEHOLDER · 3D HERO MODEL"
              hint="Supply public/models/hero-athlete.glb (Draco). CSS/Motion fallback is active."
              className="h-[280px] lg:h-[420px]"
            />
          ) : (
            <Suspense
              fallback={
                <AssetPlaceholder
                  label="LOADING · 3D HERO"
                  hint="Lazy-loading the studio canvas."
                  className="h-[280px] lg:h-[420px]"
                />
              }
            >
              <HeroCanvas src={MODEL_SRC} />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
}
