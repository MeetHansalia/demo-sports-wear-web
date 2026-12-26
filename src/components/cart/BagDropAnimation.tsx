"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BagBack, BagFront } from "@/components/fx/ShoppingBagArt";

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

function easeInOut(value: number) {
  const t = clamp(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

/** Quadratic curve from 0 to `to`, pulled towards `control` on the way. */
function curve(control: number, to: number, amount: number) {
  return 2 * (1 - amount) * amount * control + amount * amount * to;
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
  const [icon, setIcon] = useState<{ x: number; y: number } | null>(null);
  const [time, setTime] = useState(0);

  // Re-measured on every play so the bag follows the header icon's real position.
  useEffect(() => {
    const update = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const rect = document.querySelector("[data-bag-target]")?.getBoundingClientRect();
      const visible = rect && rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
      setIcon(
        visible
          ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
          : null,
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [playId]);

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
    const left = viewport.w / 2 - width / 2;
    const top =
      viewport.w < 640 ? Math.round(viewport.h * 0.42) : Math.max(viewport.h * 0.46, viewport.h - height - 72);
    const boxLeft = left - width * 0.04;
    const boxTop = top - width * 0.44;
    // No header icon on screen: fall back to the top-right corner.
    const target = icon ?? { x: viewport.w - 48, y: 40 };
    return {
      width,
      height,
      left,
      top,
      boxLeft,
      boxTop,
      // Distance from the centre of the drawn bag to the centre of the icon.
      flyX: target.x - (boxLeft + width * 0.56),
      flyY: target.y - (boxTop + width * 0.7),
    };
  }, [viewport, icon]);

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
    y: bag.top + bag.width * 0.18,
    w: bag.width * 0.46,
    h: bag.height * 0.4,
  };

  const rise = ease(time / 0.42);
  // Once the garment is inside, the bag curves right and up into the header icon.
  const fly = easeInOut((time - 1.5) / 0.85);
  const bagX = curve(bag.flyX * 0.7, bag.flyX, fly);
  const bagY = mix(viewport.h * 0.42, 0, rise) + curve(bag.flyY * 0.25, bag.flyY, fly);
  const bagScale = mix(1, 0.12, fly);
  const bagOpacity = time < 1.5 ? rise : 1 - clamp((time - 2.25) / 0.17);

  let garment = start;
  let garmentOpacity = 0;
  if (time >= 0.16 && time < 0.9) {
    garment = mixBox(start, hover, ease((time - 0.16) / 0.74));
    garmentOpacity = 1;
  } else if (time >= 0.9 && time < 1.5) {
    garment = mixBox(hover, inside, ease((time - 0.9) / 0.6));
    // Stays solid until the front of the bag has covered it.
    garmentOpacity = 1 - clamp((time - 1.38) / 0.12);
  }

  // Shared by both halves so they move as one bag with the garment in between.
  const bagStyle: React.CSSProperties = {
    left: bag.boxLeft,
    top: bag.boxTop,
    width: bag.width * 1.12,
    opacity: bagOpacity,
    transform: `translate(${bagX}px, ${bagY}px) scale(${bagScale})`,
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true">
      <div className="absolute z-0" style={bagStyle}>
        <BagBack />
      </div>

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

      <div className="absolute z-20" style={bagStyle}>
        <BagFront />
      </div>
    </div>
  );
}
