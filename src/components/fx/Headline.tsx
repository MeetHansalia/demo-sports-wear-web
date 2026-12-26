"use client";

import SplitText from "@/components/SplitText";

export function Headline({
  text,
  as = "h2",
  className,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <SplitText
      text={text}
      tag={as}
      splitType="words"
      effect="rise"
      trigger="view"
      className={className}
    />
  );
}
