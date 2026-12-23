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
          left: bag.left - bag.width * 0.04,
          top: bag.top - 86,
          width: bag.width * 1.12,
          opacity: bagOpacity,
          transform: `translateY(${bagY}px)`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 240 300"
          className="block h-auto w-full overflow-visible"
        >
          <defs>
            <linearGradient id="bag-front" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#f6f4f0" />
              <stop offset="1" stopColor="#e4e0d8" />
            </linearGradient>
            <linearGradient id="bag-side" x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0" stopColor="#cfc9bf" />
              <stop offset="0.42" stopColor="#e7e3dc" />
              <stop offset="1" stopColor="#c8c2b8" />
            </linearGradient>
            <linearGradient id="bag-inside" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0" stopColor="#8f887e" />
              <stop offset="0.55" stopColor="#b8b1a6" />
              <stop offset="1" stopColor="#d6d0c6" />
            </linearGradient>
            <filter id="bag-shadow" x="-30%" y="-20%" width="160%" height="150%">
              <feDropShadow dx="2" dy="12" stdDeviation="8" floodColor="#111111" floodOpacity="0.2" />
            </filter>
          </defs>

          <g filter="url(#bag-shadow)">
            <path d="M70 88 L200 100 L200 254 L70 242 Z" fill="#ece9e3" />
            <path d="M24 114 L70 88 L200 100 L154 128 Z" fill="url(#bag-inside)" />
            <path d="M70 88 L200 100 L188 114 L80 104 Z" fill="#9d968b" />
            <path d="M24 114 L70 88 L78 104 L36 126 Z" fill="#aaa398" />
            <path d="M36 122 L80 104 L188 114 L146 134 Z" fill="#7d766c" />

            <path d="M154 128 L200 100 L200 266 L154 294 Z" fill="url(#bag-side)" />
            <path d="M154 142 L200 114" stroke="#b7b0a6" strokeWidth="1.3" />
            <path d="M177 114 L177 280" stroke="#bfb8ad" strokeWidth="1.2" />

            <path d="M24 114 L154 128 L154 294 L24 280 Z" fill="url(#bag-front)" />
            <path d="M24 114 L154 128 L154 142 L24 128 Z" fill="#f1eee8" />
            <path d="M24 128 L154 142" stroke="#d0c9bf" strokeWidth="1.3" />
            <path d="M154 128 L154 294" stroke="#c3bcb1" strokeWidth="1.5" />
            <path d="M24 114 L24 280" stroke="#ffffff" strokeWidth="1.5" />

            <ellipse cx="54" cy="140" rx="7" ry="4.2" fill="#e2ddd4" stroke="#c7c0b5" strokeWidth="0.9" />
            <ellipse cx="128" cy="148" rx="7" ry="4.2" fill="#e2ddd4" stroke="#c7c0b5" strokeWidth="0.9" />

            <path
              d="M92 102 C100 36 146 30 128 148"
              fill="none"
              stroke="#4d4a44"
              strokeWidth="6.6"
              strokeLinecap="round"
            />
            <path
              d="M92 102 C100 36 146 30 128 148"
              fill="none"
              stroke="#ddd8cf"
              strokeWidth="3.1"
              strokeLinecap="round"
              strokeDasharray="2.1 2.4"
            />

            <path
              d="M54 140 C44 28 130 32 176 112"
              fill="none"
              stroke="#45423c"
              strokeWidth="6.8"
              strokeLinecap="round"
            />
            <path
              d="M54 140 C44 28 130 32 176 112"
              fill="none"
              stroke="#e2ddd5"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="2.1 2.4"
            />

            <circle cx="54" cy="140" r="2.6" fill="#35322d" />
            <circle cx="128" cy="148" r="2.6" fill="#35322d" />
            <circle cx="92" cy="102" r="2.2" fill="#35322d" />
            <circle cx="176" cy="112" r="2.2" fill="#35322d" />

            <text
              x="89"
              y="214"
              textAnchor="middle"
              fill="#111111"
              fontSize="20"
              fontWeight="600"
              letterSpacing="3.2"
              transform="matrix(1 0.108 0 1 0 -9.6)"
            >
              WE FIVE
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
