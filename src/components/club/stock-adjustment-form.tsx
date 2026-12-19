"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

import { adjustStock } from "@/app/(pages)/products/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import type {
    StockAdjustmentResult,
} from "@/schemas/stock-adjustment";

type StockAdjustmentFormProps = {
    variants: {
        id: string;
        productName: string;
        sku: string;
        quantity: number;
    }[];

    initialVariantId?: string;
};

export function StockAdjustmentForm({
                                        variants,
                                        initialVariantId,
                                    }: StockAdjustmentFormProps) {
    const router = useRouter();

    const [variantId, setVariantId] = useState(() => {
        if (
            initialVariantId &&
            variants.some(
                (variant) => variant.id === initialVariantId,
            )
        ) {
            return initialVariantId;
        }

        if (variants.length === 1) {
            return variants[0]?.id ?? "";
        }

        return "";
    });
    const [direction, setDirection] =
        useState<"add" | "remove">("add");
    const [quantity, setQuantity] = useState("");

    const [result, setResult] =
        useState<StockAdjustmentResult | null>(null);

    const [pending, setPending] = useState(false);

    const selectedVariant = variants.find(
        (variant) => variant.id === variantId,
    );

    const currentQuantity =
        result?.success && result.variantId === variantId
            ? result.quantity
            : selectedVariant?.quantity;

    const fieldErrors =
        result && !result.success
            ? result.fieldErrors
            : undefined;

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (pending) return;

        const amount = quantity.trim();

        if (!/^\d+$/.test(amount) || Number(amount) === 0) {
            setResult({
                success: false,
                message: "Enter a positive whole number.",
                fieldErrors: {
                    quantityChange: ["Enter a quantity greater than zero."],
                },
            });

            return;
        }

        const quantityChange =
            direction === "remove" ? `-${amount}` : amount;

        setResult(null);
        setPending(true);

        try {
            const adjustment = await adjustStock({
                variantId,
                quantityChange,
            });

            setResult(adjustment);

            if (adjustment.success) {
                setQuantity("");
                router.refresh();
            }
        } catch (error) {
            console.error("Stock adjustment request failed.", error);

            setResult({
                success: false,
                message: "Unable to adjust stock. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Adjust stock"
            aria-busy={pending}
            className="flex flex-col gap-6"
        >
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5"
            >
                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="variantId"
                        className="text-sm font-medium"
                    >
                        Product variant
                    </label>

                    <select
                        id="variantId"
                        name="variantId"
                        value={variantId}
                        onChange={(event) => {
                            setVariantId(event.currentTarget.value);
                            setResult(null);
                        }}
                        required
                        aria-invalid={Boolean(fieldErrors?.variantId)}
                        aria-describedby={
                            fieldErrors?.variantId
                                ? "variant-error"
                                : undefined
                        }
                        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="" disabled>
                            Select a variant
                        </option>

                        {variants.map((variant) => (
                            <option key={variant.id} value={variant.id}>
                                {variant.productName} - {variant.sku}
                            </option>
                        ))}
                    </select>

                    {fieldErrors?.variantId?.[0] && (
                        <p
                            id="variant-error"
                            role="alert"
                            className="text-sm text-red-600 dark:text-red-400"
                        >
                            {fieldErrors.variantId[0]}
                        </p>
                    )}
                </div>

                {selectedVariant && (
                    <div className="rounded-md bg-zinc-100 p-4 dark:bg-zinc-800">
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            Last known stock
                        </p>

                        <p className="text-2xl font-semibold">
                            {currentQuantity}
                        </p>
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="direction"
                        className="text-sm font-medium"
                    >
                        Adjustment type
                    </label>

                    <select
                        id="direction"
                        name="direction"
                        value={direction}
                        onChange={(event) =>
                            setDirection(
                                event.currentTarget.value === "remove"
                                    ? "remove"
                                    : "add",
                            )
                        }
                        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="add">Add stock</option>
                        <option value="remove">Remove stock</option>
                    </select>
                </div>

                <TextField
                    label="Quantity"
                    name="quantity"
                    inputMode="numeric"
                    value={quantity}
                    onChange={(event) =>
                        setQuantity(event.currentTarget.value)
                    }
                    error={fieldErrors?.quantityChange?.[0]}
                    required
                />
            </fieldset>

            {result ? (
                result.success ? (
                    <p
                        role="status"
                        className="text-sm text-green-700 dark:text-green-400"
                    >
                        Stock adjusted successfully.
                        New quantity: {result.quantity}.
                    </p>
                ) : (
                    <p
                        role="alert"
                        className="text-sm text-red-600 dark:text-red-400"
                    >
                        {result.message}
                    </p>
                )
            ) : null}

            <Button
                type="submit"
                disabled={pending || variants.length === 0}
                className="self-start"
            >
                {pending ? "Updating..." : "Adjust stock"}
            </Button>
        </form>
    );
}