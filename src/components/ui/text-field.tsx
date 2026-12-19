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
        <div className="flex flex-col gap-2">
            <label
                htmlFor={inputId}
                className="text-sm font-semibold"
            >
                {label}
            </label>

            <input
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${inputId}-error` : undefined}
                className={cn(
                    "min-h-12 w-full rounded-lg border bg-surface px-3 py-2.5 text-base outline-none transition-colors placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-brand-text/30 disabled:opacity-50",
                    error
                        ? "border-red-500"
                        : "border-ui-border focus:border-brand-text",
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