"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

import { saveVariantChanges } from "@/app/(pages)/products/actions";
import { BarcodeScanButton } from "@/components/club/barcode-scan-button";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import {
    PRODUCT_SKU_MAX_LENGTH,
    PRODUCT_BARCODE_MAX_LENGTH,
    VARIANT_SIZE_MAX_LENGTH,
    VARIANT_COLOUR_MAX_LENGTH,
    SHELF_LOCATION_MAX_LENGTH,
} from "@/schemas/product-registration";

import type {
    VariantUpdateResult,
} from "@/schemas/inventory-update";

type VariantEditFormProps = {
    variant: {
        id: string;
        size: string | null;
        colour: string | null;
        sku: string;
        barcode: string | null;
        minimumQuantity: number;
        shelfLocation: string;
    };
};

export function VariantEditForm({
                                    variant,
                                }: VariantEditFormProps) {
    const router = useRouter();

    const [result, setResult] =
        useState<VariantUpdateResult | null>(null);

    const [pending, setPending] = useState(false);

    const [barcode, setBarcode] = useState(
        variant.barcode ?? "",
    );

    const fieldErrors =
        result && !result.success
            ? result.fieldErrors
            : undefined;

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (pending) return;

        const input = {
            ...Object.fromEntries(
                new FormData(event.currentTarget),
            ),
            variantId: variant.id,
        };

        setResult(null);
        setPending(true);

        try {
            const update = await saveVariantChanges(input);

            setResult(update);

            if (update.success) {
                router.refresh();
            }
        } catch {
            setResult({
                success: false,
                message: "Unable to update the variant. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Edit variant"
            aria-busy={pending}
            className="flex flex-col gap-6"
        >
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5"
            >
                <legend className="mb-4 text-lg font-semibold">
                    Variant information
                </legend>

                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        label="Size (optional)"
                        name="size"
                        defaultValue={variant.size ?? ""}
                        autoComplete="off"
                        maxLength={VARIANT_SIZE_MAX_LENGTH}
                        error={fieldErrors?.size?.[0]}
                    />

                    <TextField
                        label="Colour (optional)"
                        name="colour"
                        defaultValue={variant.colour ?? ""}
                        autoComplete="off"
                        maxLength={VARIANT_COLOUR_MAX_LENGTH}
                        error={fieldErrors?.colour?.[0]}
                    />
                </div>

                <TextField
                    label="SKU"
                    name="sku"
                    defaultValue={variant.sku}
                    autoComplete="off"
                    maxLength={PRODUCT_SKU_MAX_LENGTH}
                    error={fieldErrors?.sku?.[0]}
                    required
                />

                <div className="flex flex-col gap-3">
                    <TextField
                        label="Barcode (optional)"
                        name="barcode"
                        autoComplete="off"
                        inputMode="numeric"
                        maxLength={PRODUCT_BARCODE_MAX_LENGTH}
                        value={barcode}
                        onChange={(event) =>
                            setBarcode(event.currentTarget.value)
                        }
                        error={fieldErrors?.barcode?.[0]}
                    />

                    <BarcodeScanButton
                        onDetected={setBarcode}
                        disabled={pending}
                    />
                </div>
            </fieldset>

            <fieldset
                disabled={pending}
                className="flex flex-col gap-5 border-t border-zinc-200 pt-5 dark:border-zinc-800"
            >
                <legend className="text-lg font-semibold">
                    Inventory settings
                </legend>

                <TextField
                    label="Minimum quantity"
                    name="minimumQuantity"
                    inputMode="numeric"
                    defaultValue={String(variant.minimumQuantity)}
                    error={fieldErrors?.minimumQuantity?.[0]}
                    required
                />

                <TextField
                    label="Shelf location"
                    name="shelfLocation"
                    defaultValue={variant.shelfLocation}
                    autoComplete="off"
                    maxLength={SHELF_LOCATION_MAX_LENGTH}
                    error={fieldErrors?.shelfLocation?.[0]}
                    required
                />
            </fieldset>

            {result ? (
                result.success ? (
                    <p
                        role="status"
                        className="text-sm text-green-700 dark:text-green-400"
                    >
                        Variant {result.sku} was updated successfully.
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
                disabled={pending}
                className="self-start"
            >
                {pending ? "Saving..." : "Save changes"}
            </Button>
        </form>
    );
}