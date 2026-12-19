import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";

const baseClasses =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text disabled:pointer-events-none disabled:opacity-50";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
      "bg-brand-primary text-white hover:bg-brand-primary-hover",

  secondary:
      "bg-brand-secondary text-[#003a6b] hover:bg-[#94c6e0]",

  ghost:
      "text-brand-text hover:bg-brand-secondary/20",
};

export function buttonClassName(
    variant: ButtonVariant = "primary",
    className?: string,
) {
  return cn(baseClasses, variantClasses[variant], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export function Button({
                         variant = "primary",
                         className,
                         type = "button",
                         ...props
                       }: ButtonProps) {
  return (
      <button
          type={type}
          className={buttonClassName(variant, className)}
          {...props}
      />
  );
}