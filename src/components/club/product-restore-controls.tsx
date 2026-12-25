"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { restoreArchivedProduct } from "@/app/(pages)/products/actions";
import { Button } from "@/components/ui/button";

type ProductRestoreControlsProps = {
    productId: string;
    productName: string;
};

export function ProductRestoreControls({
                                           productId,
                                           productName,
                                       }: ProductRestoreControlsProps) {
    const router = useRouter();

    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleRestore() {
        if (pending) return;

        setPending(true);
        setError(null);

        try {
            const result = await restoreArchivedProduct({
                productId,
            });

            if (!result.success) {
                setError(result.message);
                return;
            }

            router.refresh();
        } catch (error) {
            console.error("Product restoration failed.", error);

            setError(
                "Unable to restore the product. Please try again.",
            );
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="flex flex-col items-start gap-2">
            <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={handleRestore}
                aria-label={`Restore ${productName}`}
            >
                {pending ? "Restoring..." : "Restore product"}
            </Button>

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