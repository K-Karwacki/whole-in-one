"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { archiveProduct } from "@/app/(pages)/products/actions";

type ProductArchiveControlsProps = {
    productId: string;
    productName: string;
    mode?: "page" | "catalogue";
};

export function ProductArchiveControls({
                                           productId,
                                           productName,
                                           mode = "page",
                                       }: ProductArchiveControlsProps) {
    const router = useRouter();

    const [confirming, setConfirming] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const compact = mode === "catalogue";

    async function handleArchive() {
        if (pending) return;

        setPending(true);
        setError(null);

        try {
            const result = await archiveProduct({
                productId,
            });

            if (result.success) {
                setConfirming(false);

                if (compact) {
                    router.refresh();
                } else {
                    router.replace("/dashboard");
                }
            } else {
                setError(result.message);
            }
        } catch {
            setError(
                "Unable to delete the product. Please try again.",
            );
        } finally {
            setPending(false);
        }
    }

    return (
        <div
            className={
                compact
                    ? "flex max-w-xs flex-col gap-2"
                    : "flex flex-col gap-4"
            }
            aria-busy={pending}
        >
            {!compact && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Remove this product and its variants from active
                    inventory. Stock movement history will be preserved.
                </p>
            )}

            {!confirming ? (
                <button
                    type="button"
                    aria-label={`Delete ${productName}`}
                    onClick={() => {
                        setConfirming(true);
                        setError(null);
                    }}
                    className={
                        compact
                            ? "inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                            : "self-start rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                    }
                >
                    {compact && (
                        <Trash2
                            size={16}
                            aria-hidden="true"
                        />
                    )}

                    {compact ? "Delete" : "Delete product"}
                </button>
            ) : (
                <div className="flex flex-col gap-3 rounded-md border border-red-200 p-4 dark:border-red-800">
                    <p className="text-sm font-medium">
                        Delete &quot;{productName}&quot;?
                    </p>

                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        All active variants must have zero stock before
                        this product can be deleted.
                    </p>

                    {compact && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Stock movement history will be preserved.
                        </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={handleArchive}
                            disabled={pending}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {pending
                                ? "Deleting..."
                                : "Confirm delete"}
                        </button>

                        <button
                            type="button"
                            disabled={pending}
                            onClick={() => {
                                setConfirming(false);
                                setError(null);
                            }}
                            className="rounded-md px-4 py-2 text-sm font-medium hover:underline disabled:opacity-50"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-600 dark:text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}