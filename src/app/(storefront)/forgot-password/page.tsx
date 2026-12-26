"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { accountService } from "@/services/account.service";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await accountService.forgotPassword(values.email);
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not process request.");
    }
  };

  return (
    <div className="wf-container py-16 lg:py-24 max-w-md mx-auto">
      <div className="text-center mb-8">
        <p className="wf-kicker text-[#6b6862]">Account Recovery</p>
        <Headline as="h1" text="Reset Password" className="text-3xl font-medium tracking-tight mt-1.5" />
        <p className="text-xs text-[#6b6862] mt-2">
          Enter the email associated with your WE FIVE account.
        </p>
      </div>

      <div className="border border-[#e5e2dc] p-7 bg-white space-y-5 text-xs">
        {message ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#3f5f46]/15 text-[#3f5f46] flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-[#2c2b28] leading-relaxed">{message}</p>
            <Link href="/login" className="inline-block">
              <Button variant="outline">Back to Sign In</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
              />
              {errors.email && <p className="text-[#8f3932] mt-1">{errors.email.message}</p>}
            </div>
            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Send Reset Link
            </Button>
            <p className="text-center text-[#6b6862] pt-2">
              <Link href="/login" className="hover:underline">
                Return to Sign In
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
