"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";

const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/account";
  const { login } = useAuth();
  const { notify } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    const res = await login(values.email, values.password);
    if (!res.ok) {
      setServerError(res.message || "Sign in failed.");
      return;
    }
    notify(res.message || "Welcome back to WE FIVE.", "success");
    router.push(next);
  };

  return (
    <div className="wf-container py-16 lg:py-24 max-w-md mx-auto">
      <div className="text-center mb-8">
        <p className="wf-kicker text-[#6b6862]">Member Access</p>
        <Headline as="h1" text="Sign In" className="text-3xl font-medium tracking-tight mt-1.5" />
        <p className="text-xs text-[#6b6862] mt-2">
          Access saved measurements, order tracking, wishlist, and loyalty rewards.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border border-[#e5e2dc] p-7 space-y-4 text-xs bg-white"
      >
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

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862]">
              Password
            </label>
            <Link href="/forgot-password" className="text-[11px] text-[#4a4844] hover:underline">
              Forgot?
            </Link>
          </div>
          <input
            type="password"
            {...register("password")}
            placeholder="••••••••"
            className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
          />
          {errors.password && <p className="text-[#8f3932] mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-[#8f3932]">{serverError}</p>}

        <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
          Sign In
        </Button>

        <p className="text-center text-[#6b6862] pt-2">
          New to WE FIVE?{" "}
          <Link href="/register" className="font-semibold text-[#111111] hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="wf-container py-20 text-center text-xs text-[#6b6862]">Loading...</div>}>
      <LoginInner />
    </Suspense>
  );
}
