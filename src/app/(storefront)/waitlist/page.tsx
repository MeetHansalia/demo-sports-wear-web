"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useToast } from "@/contexts/ToastContext";
import { storefrontService } from "@/services/storefront.service";

const waitlistSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  interestedCollection: z.string(),
});

type WaitlistValues = z.infer<typeof waitlistSchema>;

export default function WaitlistPage() {
  const { notify } = useToast();
  const [joined, setJoined] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistValues>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: { interestedCollection: "Drop 05 · Monolith Winter System" },
  });

  const onSubmit = async (values: WaitlistValues) => {
    const res = await storefrontService.joinWaitlist(values);
    setJoined(true);
    notify(
      res.__adapterMode === "preview"
        ? "Waitlist registration previewed locally."
        : "You're confirmed on the WE FIVE waitlist.",
      "success",
    );
  };

  return (
    <div className="wf-container py-16 lg:py-24 max-w-lg mx-auto">
      <div className="text-center mb-8">
        <p className="wf-kicker text-[#6b6862]">Early Access</p>
        <Headline as="h1" text="Join the Waitlist" className="text-3xl sm:text-4xl font-medium tracking-tight mt-2" />
        <p className="text-xs text-[#6b6862] mt-2 leading-relaxed">
          Receive your private link 24 hours before numbered archive capsules open to the public.
        </p>
      </div>

      {joined ? (
        <div className="border border-[#e5e2dc] bg-[#f7f6f3] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#111111] text-white mx-auto flex items-center justify-center">
            <Check className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-medium">You&apos;re Reserved</h2>
          <p className="text-xs text-[#4a4844]">
            Watch your inbox ahead of the Drop 05 dispatch.
          </p>
          <Link href="/shop" className="inline-block">
            <Button variant="outline">Browse Current Archive</Button>
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="border border-[#e5e2dc] p-7 space-y-4 text-xs"
        >
          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Full Name
            </label>
            <input {...register("name")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
            {errors.name && <p className="text-[#8f3932] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Email Address
            </label>
            <input type="email" {...register("email")} className="w-full h-11 px-3 border border-[#e5e2dc]" />
            {errors.email && <p className="text-[#8f3932] mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-[10.5px] uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Interested Release
            </label>
            <select
              {...register("interestedCollection")}
              className="w-full h-11 px-3 border border-[#e5e2dc] bg-white"
            >
              <option>Drop 05 · Monolith Winter System</option>
              <option>Espresso Capsule Restock</option>
              <option>Pace Lab Running Pack</option>
              <option>FASHN AI Virtual Try-On Beta</option>
            </select>
          </div>
          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            Reserve Early Access
          </Button>
        </form>
      )}
    </div>
  );
}
