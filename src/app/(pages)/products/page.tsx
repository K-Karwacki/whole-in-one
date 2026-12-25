import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";

import { requireStaff } from "@/server/auth/session";
import { getInventoryVariants } from "@/server/db/products";

export const metadata: Metadata = {
    title: "Find product",
};

export default function ProductsPage({
                                         searchParams,
                                     }: PageProps<"/products">) {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading products...
                    </p>
                }
            >
                <Products searchParams={searchParams} />
            </Suspense>
        </div>
    );
}

async function Products({
                            searchParams,
                        }: Pick<PageProps<"/products">, "searchParams">) {
    await requireStaff();

    const { q } = await searchParams;

    const searchTerm =
        typeof q === "string"
            ? q.trim().slice(0, 120)
            : "";

    const variants = searchTerm
        ? await getInventoryVariants(searchTerm)
        : [];

    return (
        <>
            <h1 className="sr-only">Find product</h1>

            {/* Unified product search */}

            <Card
                id="barcode-lookup"
                className="scroll-mt-24 flex flex-col gap-4"
            >
                <form
                    action="/products"
                    method="get"
                    role="search"
                    aria-label="Search inventory"
                    className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                    <div className="min-w-0 flex-1">
                        <TextField
                            key={searchTerm}
                            label="Search products"
                            name="q"
                            type="search"
                            defaultValue={searchTerm}
                            autoComplete="off"
                            maxLength={120}
                            placeholder="Product name, brand, SKU or barcode"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit">
                            Search
                        </Button>

                        {searchTerm && (
                            <Link
                                href="/products"
                                className={buttonClassName("secondary")}
                            >
                                Clear
                            </Link>
                        )}
                    </div>
                </form>
            </Card>

            {/* Results heading */}

            {searchTerm && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">
                        Search results
                    </h2>

                    <p
                        role="status"
                        className="text-sm text-zinc-500 dark:text-zinc-400"
                    >
                        {variants.length}{" "}
                        {variants.length === 1 ? "variant" : "variants"}
                        {" matching "}
                        &quot;{searchTerm}&quot;
                    </p>
                </div>
            )}

            {/* Product results */}

            {searchTerm && (variants.length === 0 ? (
                <Card>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        No matching product variants found.
                    </p>
                </Card>
            ) : (
                <div className="grid gap-4 xl:grid-cols-2">
                    {variants.map((variant) => (
                        <Card
                            key={variant.id}
                            className="flex min-w-0 flex-col gap-5"
                        >
                            {/* Product name and stock status */}

                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-lg font-semibold tracking-tight">
                                        {variant.product.name}
                                    </h3>

                                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                                        {variant.product.brand && (
                                            <>
                                                {variant.product.brand}
                                                {" · "}
                                            </>
                                        )}

                                        {variant.product.category.name}
                                    </p>
                                </div>

                                {variant.quantity === 0 ? (
                                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                                        Out of stock
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                                        In stock
                                    </span>
                                )}
                            </div>

                            {/* Variant information */}

                            <dl className="grid grid-cols-2 gap-4 border-t border-ui-border pt-4">
                                <div className="min-w-0">
                                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Size
                                    </dt>

                                    <dd className="mt-1 text-sm font-medium">
                                        {variant.size ?? "-"}
                                    </dd>
                                </div>

                                <div className="min-w-0">
                                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Colour
                                    </dt>

                                    <dd className="mt-1 text-sm font-medium">
                                        {variant.colour ?? "-"}
                                    </dd>
                                </div>

                                <div className="min-w-0">
                                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                                        SKU
                                    </dt>

                                    <dd className="mt-1 break-all text-sm font-medium">
                                        {variant.sku}
                                    </dd>
                                </div>

                                <div className="min-w-0">
                                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Barcode
                                    </dt>

                                    <dd className="mt-1 break-all text-sm font-medium">
                                        {variant.barcode ?? "-"}
                                    </dd>
                                </div>
                            </dl>

                            {/* Stock information */}

                            <div className="grid grid-cols-2 gap-4 rounded-lg bg-background p-4">
                                <div>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Current stock
                                    </p>

                                    <p className="mt-1 text-3xl font-semibold text-brand-text">
                                        {variant.quantity}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Minimum stock
                                    </p>

                                    <p className="mt-1 text-xl font-semibold">
                                        {variant.minimumQuantity}
                                    </p>
                                </div>

                                <div className="col-span-2">
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Shelf location
                                    </p>

                                    <p className="mt-1 font-semibold text-brand-text">
                                        {variant.shelfLocation}
                                    </p>
                                </div>
                            </div>

                            {/* View product details */}

                            <div className="mt-auto flex justify-end">
                                <Link
                                    href={`/products/${variant.product.id}?variantId=${variant.id}`}
                                    aria-label={`View details for ${variant.product.name}, ${variant.sku}`}
                                    className={buttonClassName()}
                                >
                                    View details
                                </Link>
                            </div>
                        </Card>
                    ))}
                </div>
            ))}
        </>
    );
}