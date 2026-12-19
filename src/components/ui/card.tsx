import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function Card({
                         className,
                         ...props
                     }: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "inventory-card w-full rounded-xl border border-ui-border bg-surface shadow-sm",
                className,
            )}
            {...props}
        />
    );
}