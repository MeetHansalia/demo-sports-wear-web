import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/format";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "light";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#ccff00] text-[#070807] border border-[#ccff00] hover:bg-[#d8ff4d] active:bg-[#b8e600]",
      secondary:
        "bg-[#f7f6f3] text-[#111111] border border-[#e5e2dc] hover:bg-[#eeece7]",
      outline:
        "bg-transparent text-[#111111] border border-[#111111] hover:bg-[#ccff00] hover:text-[#070807] hover:border-[#ccff00]",
      ghost:
        "bg-transparent text-[#111111] border border-transparent hover:bg-[#f7f6f3]",
      light:
        "bg-white text-[#111111] border border-white hover:bg-[#eeece7]",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-4 text-[11px] tracking-[0.14em]",
      md: "h-11 px-6 text-[11px] tracking-[0.16em]",
      lg: "h-13 px-8 text-[12px] tracking-[0.18em]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold uppercase transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
