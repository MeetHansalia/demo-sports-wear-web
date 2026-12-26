import React from "react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";

export default function NotFoundPage() {
  return (
    <div className="wf-container py-28 text-center space-y-5">
      <p className="wf-kicker text-[#6b6862]">404 · Page Unavailable</p>
      <Headline
        as="h1"
        text="Return to quiet ground."
        className="text-4xl sm:text-5xl font-medium tracking-tight"
      />
      <p className="text-xs sm:text-sm text-[#6b6862] max-w-md mx-auto">
        The page you requested could not be found in the WE FIVE archive.
      </p>
      <div className="pt-2 flex justify-center gap-3">
        <Link href="/"><Button>Homepage</Button></Link>
        <Link href="/shop"><Button variant="outline">Shop All</Button></Link>
      </div>
    </div>
  );
}
