"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import { WeFiveLogo } from "@/components/common/Logo";
import { storefrontService } from "@/services/storefront.service";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type NewsletterForm = z.infer<typeof newsletterSchema>;

export function Footer() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterForm>({
    resolver: zodResolver(newsletterSchema),
  });

  const onSubmit = async (values: NewsletterForm) => {
    setStatusMessage(null);
    try {
      const res = await storefrontService.subscribeNewsletter(values.email, "footer");
      setSubscribed(true);
      setStatusMessage(
        res.__adapterMode === "preview"
          ? "Preview signup recorded locally (connect Express API for live mailing list)."
          : "Welcome to WE FIVE. Early drop invitations are on their way.",
      );
      reset();
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : "Could not subscribe.");
    }
  };

  return (
    <footer className="bg-[#070807] text-white mt-auto border-t border-[#ccff00]/20">
      <motion.div
        className="wf-container py-16 lg:py-20"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 border-b border-white/12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-4 space-y-6">
            <WeFiveLogo inverted />
            <p className="font-editorial italic text-xl text-white/85">
              Quiet Power Within.
            </p>
            <p className="text-xs leading-relaxed text-white/65 max-w-sm">
              Join the private archive list for early access to numbered drops, fabric research notes, and invitation-only studio sessions.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="max-w-sm">
              <div className="flex items-center border-b border-white/40 focus-within:border-white transition-colors pb-2">
                <input
                  type="email"
                  placeholder="Email address"
                  {...register("email")}
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-label="Subscribe to newsletter"
                  className="text-white hover:opacity-70 transition-opacity cursor-pointer disabled:opacity-40"
                >
                  {subscribed ? (
                    <Check className="w-4 h-4 text-[#8eb395]" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.email && (
                <p className="text-[11px] text-[#e08b82] mt-1.5">{errors.email.message}</p>
              )}
              {statusMessage && (
                <p className="text-[11px] text-[#b7cbb9] mt-1.5">{statusMessage}</p>
              )}
            </form>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
                Shop
              </p>
              <ul className="space-y-2.5 text-xs text-white/80">
                <li><Link href="/collections/women" className="hover:text-white">Women</Link></li>
                <li><Link href="/collections/men" className="hover:text-white">Men</Link></li>
                <li><Link href="/category/bags" className="hover:text-white">Accessories</Link></li>
                <li><Link href="/shop?sort=newest" className="hover:text-white">New Arrivals</Link></li>
                <li><Link href="/shop?sort=best_selling" className="hover:text-white">Best Sellers</Link></li>
                <li><Link href="/coming-soon" className="hover:text-white">Coming Soon</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
                Fit & Craft
              </p>
              <ul className="space-y-2.5 text-xs text-white/80">
                <li><Link href="/ai-size-assistant" className="hover:text-white">AI Size Assistant</Link></li>
                <li><Link href="/size-guide" className="hover:text-white">Size Guide</Link></li>
                <li><Link href="/fabric-guide" className="hover:text-white">Fabric Guide</Link></li>
                <li><Link href="/about" className="hover:text-white">Our Philosophy</Link></li>
                <li><Link href="/membership" className="hover:text-white">Membership</Link></li>
                <li><Link href="/loyalty" className="hover:text-white">Loyalty Rewards</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
                Client Care
              </p>
              <ul className="space-y-2.5 text-xs text-white/80">
                <li><Link href="/help" className="hover:text-white">Help Centre</Link></li>
                <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link href="/order-tracking" className="hover:text-white">Order Tracking</Link></li>
                <li><Link href="/returns" className="hover:text-white">Returns & Exchanges</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link href="/waitlist" className="hover:text-white">Join Waitlist</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
                Legal
              </p>
              <ul className="space-y-2.5 text-xs text-white/80">
                <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
                <li><Link href="/return-policy" className="hover:text-white">Return Policy</Link></li>
                <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-white/50">
          <p>© 2026 WE FIVE Sportswear. All rights reserved.</p>
          <p className="tracking-[0.14em] uppercase">Mumbai · London · Tokyo</p>
        </div>
      </motion.div>
    </footer>
  );
}
