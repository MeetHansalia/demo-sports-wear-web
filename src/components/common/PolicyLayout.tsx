import React from "react";
import { Headline } from "@/components/fx/Headline";

export function PolicyLayout({
  kicker = "Legal & Care",
  title,
  updated = "December 2026",
  sections,
}: {
  kicker?: string;
  title: string;
  updated?: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <article className="wf-container py-14 lg:py-20 max-w-3xl mx-auto">
      <header className="border-b border-[#e5e2dc] pb-8 mb-10">
        <p className="wf-kicker text-[#6b6862]">{kicker}</p>
        <Headline
          as="h1"
          text={title}
          className="text-3xl sm:text-5xl font-medium tracking-tight mt-2"
        />
        <p className="text-xs text-[#99958e] mt-3">Last updated: {updated}</p>
      </header>
      <div className="space-y-8">
        {sections.map((s) => (
          <section key={s.heading} className="space-y-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#111111]">
              {s.heading}
            </h2>
            <p className="text-sm leading-relaxed text-[#4a4844]">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
