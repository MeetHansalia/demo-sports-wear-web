"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="wf-container py-28 text-center space-y-5">
      <p className="wf-kicker text-[#8f3932]">Something Went Wrong</p>
      <Headline as="h1" text="We couldn't load this view." className="text-3xl font-medium tracking-tight" />
      <p className="text-xs text-[#6b6862] max-w-md mx-auto">
        {error.message || "An unexpected client error occurred."}
      </p>
      <div className="pt-2 flex justify-center gap-3">
        <Button onClick={reset}>Try Again</Button>
        <Link href="/"><Button variant="outline">Go Home</Button></Link>
      </div>
    </div>
  );
}
