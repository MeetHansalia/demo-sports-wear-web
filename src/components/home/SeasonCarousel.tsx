"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight } from "lucide-react";

type SeasonSlide = {
  image: string;
  kicker: string;
  title: string;
  copy: string;
  href: string;
  focus: string;
};

const SLIDES: SeasonSlide[] = [
  {
    image: "/images/hero-men.jpg",
    kicker: "New Season",
    title: "Autumn Winter Collection",
    copy: "Layered warmth and technical shells built for colder days.",
    href: "/shop",
    focus: "50% 30%",
  },
  {
    image: "/images/brand-story.jpg",
    kicker: "Studio",
    title: "Studio Form",
    copy: "Quiet silhouettes cut for long, focused sessions.",
    href: "/shop",
    focus: "50% 25%",
  },
  {
    image: "/images/activity-run.jpg",
    kicker: "Performance",
    title: "Open Run",
    copy: "Lightweight shells that move with every stride.",
    href: "/shop",
    focus: "50% 20%",
  },
  {
    image: "/images/hero-women.jpg",
    kicker: "Everyday",
    title: "Everyday Essentials",
    copy: "Soft, structured pieces made to be worn on repeat.",
    href: "/shop",
    focus: "50% 28%",
  },
  {
    image: "/images/prod-w-jacket-black.jpg",
    kicker: "Outerwear",
    title: "Winter Outerwear",
    copy: "Insulated layers with a clean, architectural line.",
    href: "/shop",
    focus: "50% 20%",
  },
  {
    image: "/images/prod-m-windbreaker.jpg",
    kicker: "Training",
    title: "Training Edit",
    copy: "Breathable kit engineered for high-output movement.",
    href: "/shop",
    focus: "50% 20%",
  },
  {
    image: "/images/prod-w-set-espresso.jpg",
    kicker: "Signature",
    title: "Espresso Set",
    copy: "Matched tones and a second-skin fit for studio days.",
    href: "/shop",
    focus: "50% 22%",
  },
  {
    image: "/images/prod-m-pullover-stone.jpg",
    kicker: "Relaxed",
    title: "Weekend Layers",
    copy: "Easy pullovers in stone and stone-washed neutrals.",
    href: "/shop",
    focus: "50% 22%",
  },
  {
    image: "/images/prod-w-bra-espresso.jpg",
    kicker: "Support",
    title: "Core Support",
    copy: "Low-profile support that stays put through the session.",
    href: "/shop",
    focus: "50% 20%",
  },
  {
    image: "/images/hero-main.jpg",
    kicker: "Archive",
    title: "The Archive Edit",
    copy: "Signature forms from the WE FIVE archive.",
    href: "/shop",
    focus: "50% 30%",
  },
];

const COUNT = SLIDES.length;
const STEP = 360 / COUNT;
const EASE = [0.65, 0, 0.25, 1] as const;

function wrap(index: number) {
  return ((index % COUNT) + COUNT) % COUNT;
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function SeasonCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const overlayRef = useRef<HTMLDivElement>(null);
  const rotation = useMotionValue(0);
  const expand = useMotionValue(0);
  const reduced = useReducedMotion();

  const [cursor, setCursor] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [inView, setInView] = useState(false);

  const cursorRef = useRef(0);
  const busyRef = useRef(false);
  const pausedUntil = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const floatClock = useRef(0);

  const active = wrap(cursor);
  const slide = SLIDES[active];

  const paint = useCallback(() => {
    const { w, h, cardW, cardH, radius, centerY } = measureLayout(sizeRef.current);
    if (!w || !h) return;
    const rot = rotation.get();
    const t = expand.get();
    const front = wrap(cursorRef.current);

    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const angle = normalizeAngle(i * STEP + rot);
      const rad = (angle * Math.PI) / 180;
      const facing = Math.cos(rad);
      const x = Math.sin(rad) * radius;
      const z = (facing - 1) * radius;
      el.style.width = `${cardW}px`;
      el.style.height = `${cardH}px`;
      el.style.left = "50%";
      el.style.top = `${centerY}px`;
      el.style.transform = `translate(-50%, -50%) translate3d(${x}px, 0px, ${z}px) rotateY(${angle}deg)`;
      const depth = (facing + 1) / 2;
      el.style.opacity = String(i === front && t > 0.001 ? 0 : 0.7 + depth * 0.3);
      el.style.filter = "none";
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.pointerEvents = facing > -0.2 ? "auto" : "none";
    });

    const overlay = overlayRef.current;
    const frontEl = cardRefs.current[front];
    const stage = stageRef.current;
    if (overlay && frontEl && stage) {
      const stageBox = stage.getBoundingClientRect();
      const frontBox = frontEl.getBoundingClientRect();
      const fromW = frontBox.width || cardW;
      const fromH = frontBox.height || cardH;
      const fromX = frontBox.left - stageBox.left;
      const fromY = frontBox.top - stageBox.top;
      const ow = fromW + (w - fromW) * t;
      const oh = fromH + (h - fromH) * t;
      const ox = fromX + (0 - fromX) * t;
      const oy = fromY + (0 - fromY) * t;
      overlay.style.width = `${ow}px`;
      overlay.style.height = `${oh}px`;
      overlay.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
      overlay.style.borderRadius = `${(mobileRadius(w) * (1 - t)).toFixed(2)}px`;
      overlay.style.opacity = t > 0.001 ? "1" : "0";
    }
  }, [expand, rotation]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      sizeRef.current = { w: rect.width, h: rect.height };
      setSize({ w: rect.width, h: rect.height });
      paint();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [paint]);

  useEffect(() => {
    const offA = rotation.on("change", paint);
    const offB = expand.on("change", paint);
    paint();
    return () => {
      offA();
      offB();
    };
  }, [expand, paint, rotation, size]);

  useEffect(() => {
    if (!inView || reduced) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      floatClock.current += dt;
      last = now;
      paint();
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [expand, inView, paint, reduced, rotation]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const turnTo = useCallback(
    async (next: number) => {
      cursorRef.current = next;
      setCursor(next);
      await animate(rotation, -next * STEP, {
        duration: reduced ? 0 : 1.15,
        ease: EASE,
      });
    },
    [reduced, rotation],
  );

  const setExpandedState = useCallback(
    async (value: boolean) => {
      await animate(expand, value ? 1 : 0, {
        duration: reduced ? 0 : value ? 0.95 : 0.8,
        ease: EASE,
      });
    },
    [expand, reduced],
  );

  useEffect(() => {
    if (!inView || reduced) return;
    let stopped = false;

    const run = async () => {
      while (!stopped) {
        await wait(800);
        if (stopped) return;
        if (document.hidden || Date.now() < pausedUntil.current) continue;

        busyRef.current = true;
        await setExpandedState(true);
        busyRef.current = false;
        await wait(2200);
        if (stopped) return;
        if (document.hidden || Date.now() < pausedUntil.current) continue;

        busyRef.current = true;
        await setExpandedState(false);
        if (stopped) return;
        await wait(350);
        if (stopped) return;
        await turnTo(cursorRef.current + 1);
        busyRef.current = false;
      }
    };

    void run();
    return () => {
      stopped = true;
    };
  }, [inView, reduced, setExpandedState, turnTo]);

  const choose = async (index: number) => {
    if (busyRef.current) return;
    busyRef.current = true;
    if (expand.get() > 0.01) {
      await setExpandedState(false);
    }
    const current = cursorRef.current;
    let delta = wrap(index - wrap(current));
    if (delta > COUNT / 2) delta -= COUNT;
    if (delta !== 0) {
      await turnTo(current + delta);
    }
    busyRef.current = false;
    await setExpandedState(true);
  };

  const { cardW, cardH } = measureLayout(size);

  return (
    <section
      ref={sectionRef}
      aria-label="Season collections"
      className="relative w-full overflow-hidden bg-black text-white"
    >
      <div
        ref={stageRef}
        className="relative h-[640px] w-full bg-black sm:h-[720px] lg:h-[780px]"
        style={{ perspective: "1200px", perspectiveOrigin: "50% 56%" }}
      >
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(-14deg)",
          }}
        >
          {SLIDES.map((item, i) => (
            <button
              key={item.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              aria-label={item.title}
              onClick={() => {
                pausedUntil.current = Date.now() + 6000;
                void choose(i);
              }}
              className="absolute overflow-hidden bg-[#111] shadow-[0_28px_48px_rgba(0,0,0,0.65)]"
              style={{
                width: cardW || 220,
                height: cardH || 320,
                borderRadius: 26,
                backfaceVisibility: "visible",
              }}
            >
              <img
                src={item.image}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: item.focus }}
              />
              <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15" />
            </button>
          ))}
        </div>

        <div
          ref={overlayRef}
          className="pointer-events-none absolute left-0 top-0 z-[150] overflow-hidden bg-black"
          style={{ opacity: 0, willChange: "transform, width, height" }}
        >
          <img
            src={slide.image}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: slide.focus }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/15 to-transparent" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-[200] bg-gradient-to-b from-black/80 via-black/40 to-transparent pb-16">
          <div className="wf-container pt-7 sm:pt-9">
            <div className="pointer-events-auto max-w-md">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="wf-kicker text-white/70">{slide.kicker}</p>
                  <h2 className="mt-2 text-3xl font-medium tracking-[-0.02em] text-white sm:text-5xl">
                    {slide.title}
                  </h2>
                  <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-white/80">
                    {slide.copy}
                  </p>
                  <Link
                    href={slide.href}
                    className="mt-5 inline-flex items-center gap-2 border-b border-white/50 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-70"
                  >
                    Shop Collection <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function normalizeAngle(angle: number) {
  const turned = ((angle % 360) + 360) % 360;
  return turned > 180 ? turned - 360 : turned;
}

function measureLayout({ w, h }: { w: number; h: number }) {
  const mobile = w < 640;
  const cardW = mobile ? Math.min(w * 0.34, 140) : Math.min(w * 0.15, 220);
  const cardH = cardW * 1.42;
  const radius = (cardW + (mobile ? 10 : 14)) / (2 * Math.tan(Math.PI / COUNT));
  const centerY = mobile ? h * 0.58 : h * 0.56;
  return { w, h, mobile, cardW, cardH, radius, centerY };
}

function mobileRadius(width: number) {
  return width < 640 ? 22 : 26;
}
