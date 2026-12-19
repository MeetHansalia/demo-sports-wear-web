"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/common/Button";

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
      <h1 className="text-3xl font-medium tracking-tight">
        We couldn&apos;t load this view.
      </h1>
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
