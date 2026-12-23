"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export interface BagFlightOrigin {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BagDropAnimationProps {
  image: string | null;
  playId: number;
  origin?: BagFlightOrigin | null;
  onDone: () => void;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const DURATION = 2.5;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function ease(value: number) {
  const t = clamp(value);
  return 1 - Math.pow(1 - t, 3);
}

function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function mixBox(from: Box, to: Box, amount: number): Box {
  return {
    x: mix(from.x, to.x, amount),
    y: mix(from.y, to.y, amount),
    w: mix(from.w, to.w, amount),
    h: mix(from.h, to.h, amount),
  };
}

export function BagDropAnimation({ image, playId, origin, onDone }: BagDropAnimationProps) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });
  const [time, setTime] = useState(0);

  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!image) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const timer = window.setTimeout(() => onDoneRef.current(), 180);
      return () => window.clearTimeout(timer);
    }

    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const next = (now - started) / 1000;
      setTime(next);
      if (next < DURATION) frame = window.requestAnimationFrame(tick);
      else onDoneRef.current();
    };
    setTime(0);
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [image, playId]);

  const bag = useMemo(() => {
    const width = Math.min(196, Math.max(148, viewport.w * 0.18));
    const height = width * 1.08;
    return {
      width,
      height,
      left: viewport.w / 2 - width / 2,
      top: viewport.w < 640 ? Math.round(viewport.h * 0.42) : Math.max(viewport.h * 0.46, viewport.h - height - 72),
    };
  }, [viewport]);

  if (!image) return null;

  const start: Box =
    origin && origin.w > 12
      ? { x: origin.x, y: origin.y, w: origin.w, h: origin.h }
      : {
          x: bag.left + bag.width * 0.16,
          y: Math.max(24, bag.top - 210),
          w: bag.width * 0.68,
          h: Math.min(220, bag.height * 1.15),
        };

  const hover: Box = {
    x: bag.left + bag.width * 0.14,
    y: bag.top - bag.height * 0.78,
    w: bag.width * 0.72,
    h: bag.height * 0.92,
  };

  const inside: Box = {
    x: bag.left + bag.width * 0.27,
    y: bag.top + 36,
    w: bag.width * 0.46,
    h: bag.height * 0.4,
  };

  const rise = ease(time / 0.42);
  const leave = ease((time - 1.95) / 0.5);
  const bagY = mix(viewport.h * 0.42, 0, rise) + mix(0, viewport.h * 0.38, leave);
  const bagOpacity = time < 1.95 ? rise : 1 - leave;

  let garment = start;
  let garmentOpacity = 0;
  if (time >= 0.16 && time < 0.9) {
    garment = mixBox(start, hover, ease((time - 0.16) / 0.74));
    garmentOpacity = 1;
  } else if (time >= 0.9 && time < 1.5) {
    garment = mixBox(hover, inside, ease((time - 0.9) / 0.6));
    garmentOpacity = 1 - ease((time - 1.22) / 0.28);
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true">
      {garmentOpacity > 0 && (
        <img
          src={image}
          alt=""
          className="absolute z-10 object-contain drop-shadow-[0_12px_24px_rgba(17,17,17,0.18)]"
          style={{
            left: garment.x,
            top: garment.y,
            width: garment.w,
            height: garment.h,
            opacity: garmentOpacity,
          }}
        />
      )}

      <div
        className="absolute z-20"
        style={{
          left: bag.left,
          top: bag.top,
          width: bag.width,
          opacity: bagOpacity,
          transform: `translateY(${bagY}px)`,
        }}
      >
        <div className="relative mx-auto h-9" style={{ width: bag.width * 0.52 }}>
          <span className="absolute left-0 top-1 h-9 w-9 rounded-full border-[3px] border-[#161616]" />
          <span className="absolute right-0 top-1 h-9 w-9 rounded-full border-[3px] border-[#161616]" />
        </div>
        <div
          className="relative -mt-1 overflow-hidden bg-[#f8f6f2] shadow-[0_22px_48px_rgba(17,17,17,0.18)]"
          style={{ height: bag.height }}
        >
          <div className="absolute inset-x-0 top-0 h-3 bg-[#ebe6de]" />
          <div className="flex h-full items-center justify-center px-3">
            <p className="text-[20px] font-medium tracking-[0.2em] text-[#111111]">WE FIVE</p>
          </div>
        </div>
      </div>
    </div>
  );
}
