import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const rowClasses =
  "flex items-center justify-between gap-4 px-6 py-4 text-sm font-medium";

export function List({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "w-full divide-y divide-black/[.08] overflow-hidden rounded-2xl border border-black/[.08] bg-background shadow-sm dark:divide-white/[.145] dark:border-white/[.145]",
        className,
      )}
      {...props}
    />
  );
}

type ListItemProps = ComponentProps<"li"> & {
  // Turns the whole row into a link.
  href?: string;
};

export function ListItem({ href, className, children, ...props }: ListItemProps) {
  return (
    <li className={cn(!href && rowClasses, className)} {...props}>
      {href ? (
        <Link
          href={href}
          className={cn(
            rowClasses,
            "transition-colors hover:bg-black/[.04] dark:hover:bg-[#1a1a1a]",
          )}
        >
          {children}
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        children
      )}
    </li>
  );
}
