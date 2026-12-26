"use client";

import { animated, useSpring } from "@react-spring/web";
import { useFxPrefs } from "./useFxPrefs";

export function TiltCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { reducedMotion, coarsePointer } = useFxPrefs();
  const [style, api] = useSpring(() => ({
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    config: { mass: 1.1, tension: 280, friction: 22 },
  }));

  if (reducedMotion || coarsePointer) {
    return <div className={className}>{children}</div>;
  }

  return (
    <animated.div
      className={className}
      style={{
        rotateX: style.rotateX,
        rotateY: style.rotateY,
        scale: style.scale,
        perspective: 900,
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        api.start({ rotateX: py * -8, rotateY: px * 10, scale: 1.02 });
      }}
      onPointerLeave={() => {
        api.start({ rotateX: 0, rotateY: 0, scale: 1 });
      }}
    >
      {children}
    </animated.div>
  );
}
