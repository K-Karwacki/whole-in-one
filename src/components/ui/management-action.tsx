import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ManagementAction = "edit" | "delete";

export function managementActionClassName(
    action: ManagementAction,
    className?: string,
) {
    return cn(
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",

        action === "edit"
            ? "border-ui-border bg-background text-brand-text hover:bg-brand-secondary/15 focus-visible:outline-brand-text"
            : "border-red-200 bg-surface text-red-700 hover:bg-red-50 focus-visible:outline-red-600",

        className,
    );
}

type ManagementActionContentProps = {
    action: ManagementAction;
    label?: string;
};

export function ManagementActionContent({
                                            action,
                                            label,
                                        }: ManagementActionContentProps) {
    const Icon = action === "edit" ? Pencil : Trash2;

    return (
        <>
            <Icon
                size={18}
                className="shrink-0"
                aria-hidden="true"
            />

            <span>
                {label ?? (action === "edit" ? "Edit" : "Delete")}
            </span>
        </>
    );
}