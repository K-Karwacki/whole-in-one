"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

import { saveProductChanges } from "@/app/(pages)/products/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import {
    PRODUCT_NAME_MAX_LENGTH,
    PRODUCT_BRAND_MAX_LENGTH,
} from "@/schemas/product-registration";

import type {
    ProductUpdateResult,
} from "@/schemas/inventory-update";

type ProductEditFormProps = {
    product: {
        id: string;
        name: string;
        brand: string | null;
        categoryId: string;
    };

    categories: {
        id: string;
        name: string;
    }[];
};

export function ProductEditForm({
                                    product,
                                    categories,
                                }: ProductEditFormProps) {
    const router = useRouter();

    const [result, setResult] =
        useState<ProductUpdateResult | null>(null);

    const [pending, setPending] = useState(false);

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
            productId: product.id,
        };

        setPending(true);
        setResult(null);

        try {
            const update = await saveProductChanges(input);

            setResult(update);

            if (update.success) {
                router.refresh();
            }
        } catch {
            setResult({
                success: false,
                message: "Unable to update the product. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Edit product"
            aria-busy={pending}
            className="flex flex-col gap-6"
        >
            <fieldset
                disabled={pending}
                className="flex flex-col gap-5"
            >
                <TextField
                    label="Product name"
                    name="name"
                    defaultValue={product.name}
                    autoComplete="off"
                    maxLength={PRODUCT_NAME_MAX_LENGTH}
                    error={fieldErrors?.name?.[0]}
                    required
                />

                <TextField
                    label="Brand (optional)"
                    name="brand"
                    defaultValue={product.brand ?? ""}
                    autoComplete="off"
                    maxLength={PRODUCT_BRAND_MAX_LENGTH}
                    error={fieldErrors?.brand?.[0]}
                />

                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="categoryId"
                        className="text-sm font-medium"
                    >
                        Category
                    </label>

                    <select
                        id="categoryId"
                        name="categoryId"
                        defaultValue={product.categoryId}
                        required
                        aria-invalid={Boolean(fieldErrors?.categoryId)}
                        aria-describedby={
                            fieldErrors?.categoryId
                                ? "category-error"
                                : undefined
                        }
                        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                        {categories.map((category) => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    {fieldErrors?.categoryId?.[0] && (
                        <p
                            id="category-error"
                            role="alert"
                            className="text-sm text-red-600 dark:text-red-400"
                        >
                            {fieldErrors.categoryId[0]}
                        </p>
                    )}
                </div>
            </fieldset>

            {result ? (
                result.success ? (
                    <p
                        role="status"
                        className="text-sm text-green-700 dark:text-green-400"
                    >
                        {result.name} was updated successfully.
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