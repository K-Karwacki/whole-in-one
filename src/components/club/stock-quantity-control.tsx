"use client";

import { useRef, useState } from "react";

import { adjustStock } from "@/app/(pages)/products/actions";
import { Button } from "@/components/ui/button";

type StockQuantityControlProps = {
    variantId: string;
    sku: string;
    quantity: number;
    minimumQuantity: number;
};

export function StockQuantityControl({
                                         variantId,
                                         sku,
                                         quantity,
                                         minimumQuantity,
                                     }: StockQuantityControlProps) {
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const adjustmentInProgress = useRef(false);

    const isLowStock = quantity < minimumQuantity;

    async function handleAdjustment(change: -1 | 1) {
        if (adjustmentInProgress.current) return;

        if (change === -1 && quantity <= 0) return;

        adjustmentInProgress.current = true;
        setPending(true);
        setError(null);

        try {
            const result = await adjustStock({
                variantId,
                quantityChange: String(change),
            });

            if (!result.success) {
                setError(result.message);
            }
        } catch (error) {
            console.error("Stock adjustment failed.", error);

            setError(
                "Unable to confirm the adjustment. Check the current stock before trying again.",
            );
        } finally {
            adjustmentInProgress.current = false;
            setPending(false);
        }
    }

    return (
        <div className="flex flex-col items-center gap-3 py-3">
            <p className="text-sm text-zinc-500">
                Current stock
            </p>

            <div className="flex items-center justify-center gap-4">
                <Button
                    variant="secondary"
                    className="h-11 w-11 shrink-0 px-0 text-xl"
                    aria-label={`Decrease stock for ${sku}`}
                    disabled={pending || quantity <= 0}
                    onClick={() => void handleAdjustment(-1)}
                >
                    −
                </Button>

                <span
                    aria-live="polite"
                    className={`min-w-12 text-center text-3xl font-semibold tabular-nums ${
                        isLowStock ? "text-red-600" : ""
                    }`}
                >
                    {quantity}
                </span>

                <Button
                    className="h-11 w-11 shrink-0 px-0 text-xl"
                    aria-label={`Increase stock for ${sku}`}
                    disabled={pending}
                    onClick={() => void handleAdjustment(1)}
                >
                    +
                </Button>
            </div>

            <p className="text-xs text-zinc-500">
                Minimum stock: {minimumQuantity}
            </p>

            {isLowStock && (
                <p
                    role="status"
                    className="text-sm font-medium text-red-600"
                >
                    {quantity === 0
                        ? "Out of stock"
                        : "Low stock"}
                </p>
            )}

            {pending && (
                <p role="status" className="text-xs text-zinc-500">
                    Updating stock...
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="text-center text-sm text-red-600"
                >
                    {error}
                </p>
            )}
        </div>
    );
}