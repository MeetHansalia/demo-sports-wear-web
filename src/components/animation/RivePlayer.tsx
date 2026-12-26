"use client";

import { useRive } from "@rive-app/react-webgl2";
import { cn } from "@/lib/utils";

interface RivePlayerProps {
  src: string;
  className?: string;
  artboard?: string;
  stateMachine?: string;
  autoplay?: boolean;
}

export function RivePlayer({
  src,
  className,
  artboard,
  stateMachine,
  autoplay = true,
}: RivePlayerProps) {
  const { RiveComponent } = useRive({
    src,
    artboard,
    stateMachine,
    autoplay,
  });

  return (
    <div className={cn("h-full w-full", className)}>
      <RiveComponent />
    </div>
  );
}
