"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/common/Button";
import { Headline } from "@/components/fx/Headline";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";

const registerSchema = z.object({
  firstName: z.string().min(2, "First name required"),
  lastName: z.string().min(2, "Last name required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  password: z.string().min(8, "Use at least 8 characters"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAccount } = useAuth();
  const { notify } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    const res = await registerAccount(values);
    if (!res.ok) {
      setServerError(res.message || "Could not create account.");
      return;
    }
    notify(res.message || "Welcome to WE FIVE Membership.", "success");
    router.push("/account");
  };

  return (
    <div className="wf-container py-16 lg:py-24 max-w-md mx-auto">
      <div className="text-center mb-8">
        <p className="wf-kicker text-[#6b6862]">Join the Archive</p>
        <Headline as="h1" text="Create Account" className="text-3xl font-medium tracking-tight mt-1.5" />
        <p className="text-xs text-[#6b6862] mt-2">
          Receive 500 welcome Quiet Points, saved AI Fit profiles, and early drop access.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border border-[#e5e2dc] p-7 space-y-4 text-xs bg-white"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              First Name
            </label>
            <input
              {...register("firstName")}
              className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
            />
            {errors.firstName && <p className="text-[#8f3932] mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
              Last Name
            </label>
            <input
              {...register("lastName")}
              className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
            />
            {errors.lastName && <p className="text-[#8f3932] mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            {...register("email")}
            className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
          />
          {errors.email && <p className="text-[#8f3932] mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
            Phone (Optional)
          </label>
          <input
            type="tel"
            {...register("phone")}
            className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
          />
        </div>

        <div>
          <label className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6b6862] mb-1.5">
            Password
          </label>
          <input
            type="password"
            {...register("password")}
            placeholder="Minimum 8 characters"
            className="w-full h-11 px-3 border border-[#e5e2dc] outline-none focus:border-[#111111]"
          />
          {errors.password && <p className="text-[#8f3932] mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-[#8f3932]">{serverError}</p>}

        <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
          Create Account
        </Button>

        <p className="text-center text-[#6b6862] pt-2">
          Already a member?{" "}
          <Link href="/login" className="font-semibold text-[#111111] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
