import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-black/[.08] bg-background p-8 shadow-sm dark:border-white/[.145]",
        className,
      )}
      {...props}
    />
  );
}
