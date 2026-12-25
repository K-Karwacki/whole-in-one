"use client";

import { useState, type SubmitEvent } from "react";

import { registerVariant } from "@/app/(pages)/products/actions";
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
    VariantRegistrationResult,
} from "@/schemas/variant-registration";

type VariantRegistrationFormProps = {
    products: {
        id: string;
        name: string;
        brand: string | null;
    }[];
    defaultProductId?: string;
};

export function VariantRegistrationForm({
                                            products,
                                            defaultProductId = "",
                                        }: VariantRegistrationFormProps) {
    const [result, setResult] =
        useState<VariantRegistrationResult | null>(null);

    const [pending, setPending] = useState(false);
    const [barcode, setBarcode] = useState("");

    const fieldErrors =
        result && !result.success
            ? result.fieldErrors
            : undefined;

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (pending) return;

        const form = event.currentTarget;
        const input = Object.fromEntries(new FormData(form));

        setResult(null);
        setPending(true);

        try {
            const registration = await registerVariant(input);

            setResult(registration);

            if (registration.success) {
                form.reset();
                setBarcode("");
            }
        } catch (error) {
            console.error("Variant registration request failed.", error);

            setResult({
                success: false,
                message:
                    "Unable to register the variant right now. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Register a variant"
            aria-busy={pending}
            className="flex flex-col gap-6"
        >
            {/* Existing product */}
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5"
            >
                <legend className="mb-4 text-lg font-semibold">
                    Product information
                </legend>

                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="productId"
                        className="text-sm font-medium"
                    >
                        Product
                    </label>

                    <select
                        id="productId"
                        name="productId"
                        defaultValue={defaultProductId}
                        required
                        aria-invalid={Boolean(fieldErrors?.productId)}
                        aria-describedby={
                            fieldErrors?.productId
                                ? "product-error"
                                : undefined
                        }
                        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        <option value="" disabled>
                            Select an existing product
                        </option>

                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.brand
                                    ? `${product.brand} - ${product.name}`
                                    : product.name}
                            </option>
                        ))}
                    </select>

                    {fieldErrors?.productId?.[0] && (
                        <p
                            id="product-error"
                            role="alert"
                            className="text-sm text-red-600 dark:text-red-400"
                        >
                            {fieldErrors.productId[0]}
                        </p>
                    )}
                </div>
            </fieldset>

            {/* Variant information */}
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5 border-t border-zinc-200 pt-5 dark:border-zinc-800"
            >
                <legend className="text-lg font-semibold">
                    Variant information
                </legend>

                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        label="Size (optional)"
                        name="size"
                        autoComplete="off"
                        maxLength={VARIANT_SIZE_MAX_LENGTH}
                        error={fieldErrors?.size?.[0]}
                    />

                    <TextField
                        label="Colour (optional)"
                        name="colour"
                        autoComplete="off"
                        maxLength={VARIANT_COLOUR_MAX_LENGTH}
                        error={fieldErrors?.colour?.[0]}
                    />
                </div>

                <TextField
                    label="SKU"
                    name="sku"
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

            {/* Stock information */}
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5 border-t border-zinc-200 pt-5 dark:border-zinc-800"
            >
                <legend className="text-lg font-semibold">
                    Stock information
                </legend>

                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        label="Initial quantity"
                        name="initialQuantity"
                        inputMode="numeric"
                        defaultValue="0"
                        error={fieldErrors?.initialQuantity?.[0]}
                        required
                    />

                    <TextField
                        label="Minimum quantity"
                        name="minimumQuantity"
                        inputMode="numeric"
                        defaultValue="0"
                        error={fieldErrors?.minimumQuantity?.[0]}
                        required
                    />
                </div>

                <TextField
                    label="Shelf location"
                    name="shelfLocation"
                    autoComplete="off"
                    maxLength={SHELF_LOCATION_MAX_LENGTH}
                    placeholder="e.g. A-03"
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
                        Variant {result.sku} was registered.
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
                disabled={pending || products.length === 0}
                className="self-start"
            >
                {pending ? "Registering..." : "Register variant"}
            </Button>
        </form>
    );
}