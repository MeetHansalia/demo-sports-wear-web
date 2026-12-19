import React from "react";
import { cn } from "@/utils/format";

export function WeFiveLogo({
  className,
  inverted = false,
  compact = false,
}: {
  className?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none tracking-[0.26em] font-semibold uppercase",
        inverted ? "text-white" : "text-[#111111]",
        className,
      )}
    >
      <svg
        width={compact ? 22 : 26}
        height={compact ? 22 : 26}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7 9.5L11.2 22.5L16 12.5L20.8 22.5L25 9.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <line
          x1="12.5"
          y1="25.2"
          x2="19.5"
          y2="25.2"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
      <span className={cn(compact ? "text-[12px]" : "text-[13.5px] sm:text-[15px]", "leading-none whitespace-nowrap")}>
        WE FIVE
      </span>
    </span>
  );
}
