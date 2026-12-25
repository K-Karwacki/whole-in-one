"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { restoreArchivedCategory } from "@/app/(pages)/categories/actions";
import { Button } from "@/components/ui/button";

type CategoryRestoreControlsProps = {
    categoryId: string;
    categoryName: string;
};

export function CategoryRestoreControls({
                                            categoryId,
                                            categoryName,
                                        }: CategoryRestoreControlsProps) {
    const router = useRouter();

    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleRestore() {
        if (pending) return;

        setPending(true);
        setError(null);

        try {
            const result = await restoreArchivedCategory({
                categoryId,
            });

            if (!result.success) {
                setError(result.message);
                return;
            }

            router.refresh();
        } catch (error) {
            console.error("Category restoration failed.", error);

            setError(
                "Unable to restore the category. Please try again.",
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
                aria-label={`Restore ${categoryName}`}
            >
                {pending ? "Restoring..." : "Restore"}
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