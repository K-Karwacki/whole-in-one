"use client";

import { useId, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

export function TextField({
  label,
  error,
  id,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(
          "h-11 rounded-lg border border-black/[.08] bg-transparent px-3 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-foreground dark:border-white/[.145]",
          error && "border-red-500 dark:border-red-500",
          className,
        )}
        {...props}
      />
      {error ? (
        <p
          id={`${inputId}-error`}
          className="text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
