"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CinematicLoader } from "./CinematicLoader";
import { CustomCursor } from "./CustomCursor";
import { FilmGrain } from "./FilmGrain";
import { GridField } from "./GridField";
import { PageTransition } from "./PageTransition";
import { ParticleField } from "./ParticleField";
import { VolumetricLight } from "./VolumetricLight";
import { isCalmRoute } from "./useFxPrefs";

function FxChrome() {
  const pathname = usePathname();
  const calm = isCalmRoute(pathname);

  useEffect(() => {
    document.documentElement.classList.add("fx-2050");
    document.documentElement.dataset.fxCalm = calm ? "true" : "false";
    return () => {
      document.documentElement.classList.remove("fx-2050");
      delete document.documentElement.dataset.fxCalm;
    };
  }, [calm]);

  return (
    <>
      {!calm && (
        <>
          <GridField />
          <VolumetricLight />
          <ParticleField />
          <FilmGrain />
        </>
      )}
      <CinematicLoader />
      <CustomCursor disabled={calm} />
    </>
  );
}

export function FxShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <FxChrome />
      </Suspense>
      <div className="fx-shell-content">{children}</div>
    </>
  );
}

export function FxMain({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <PageTransition>{children}</PageTransition>
    </Suspense>
  );
}
