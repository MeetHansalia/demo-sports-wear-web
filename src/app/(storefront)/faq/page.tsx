"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Headline } from "@/components/fx/Headline";
import { storefrontService } from "@/services/storefront.service";
import type { FaqItem } from "@/types/api";
import { cn } from "@/utils/format";

export default function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("All");

  useEffect(() => {
    storefrontService.getFaqs().then((res) => {
      setFaqs(res.data || []);
      if (res.data?.[0]) setOpenId(res.data[0].id);
    });
  }, []);

  const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category)))];
  const filtered =
    category === "All" ? faqs : faqs.filter((f) => f.category === category);

  return (
    <div className="wf-container py-14 lg:py-20 max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <p className="wf-kicker text-[#6b6862]">Support</p>
        <Headline as="h1" text="Frequently Asked Questions" className="text-3xl sm:text-5xl font-medium tracking-tight mt-2" />
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] border cursor-pointer",
              category === cat
                ? "bg-[#111111] text-white border-[#111111]"
                : "border-[#e5e2dc] text-[#4a4844]",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="border-t border-b border-[#e5e2dc] divide-y divide-[#e5e2dc]">
        {filtered.map((item) => (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(openId === item.id ? null : item.id)}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#99958e] mb-1">
                  {item.category}
                </p>
                <p className="text-sm font-medium text-[#111111]">{item.question}</p>
              </div>
              <ChevronDown
                className={cn(
                  "w-4 h-4 shrink-0 text-[#6b6862] transition-transform",
                  openId === item.id && "rotate-180",
                )}
              />
            </button>
            {openId === item.id && (
              <p className="pb-5 text-xs sm:text-sm leading-relaxed text-[#4a4844]">
                {item.answer}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
