import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BarcodeProductLookup } from "@/components/club/barcode-product-lookup";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/text-field";

import { requireStaff } from "@/server/auth/session";
import { getInventoryVariants } from "@/server/db/products";

export const metadata: Metadata = {
    title: "Products",
};

export default function ProductsPage({
                                         searchParams,
                                     }: PageProps<"/products">) {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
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
        typeof q === "string" ? q.trim().slice(0, 120) : "";

    const variants = await getInventoryVariants(searchTerm);

    return (
        <>
            <div className="flex flex-col gap-2">
                <Link
                    href="/dashboard"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to dashboard
                </Link>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Products
                    </h1>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/products/register"
                            className={buttonClassName()}
                        >
                            Register product
                        </Link>

                        <Link
                            href="/products/variants/register"
                            className={buttonClassName()}
                        >
                            Register variant
                        </Link>

                        <Link
                            href="/products/stock"
                            className={buttonClassName()}
                        >
                            Adjust stock
                        </Link>

                        <Link
                            href="/products/stock/history"
                            className={buttonClassName()}
                        >
                            Stock history
                        </Link>

                        <Link
                            href="/products/low-stock"
                            className={buttonClassName()}
                        >
                            Low stock
                        </Link>
                    </div>
                </div>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    View products, variants and current stock quantities.
                </p>
            </div>

            {/* Barcode lookup */}
            <Card
                id="barcode-lookup"
                className="scroll-mt-24 flex flex-col gap-6"
            >
                <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold tracking-tight">
                        Find by barcode
                    </h2>

                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Scan or enter a barcode to find a product variant.
                    </p>
                </div>

                <BarcodeProductLookup />
            </Card>

            {/* General product search */}
            <Card className="flex flex-col gap-4">
                <form
                    action="/products"
                    method="get"
                    role="search"
                    className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                    <div className="flex-1">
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

                    <Button type="submit">
                        Search
                    </Button>

                    {searchTerm && (
                        <Link
                            href="/products"
                            className={buttonClassName()}
                        >
                            Clear
                        </Link>
                    )}
                </form>

                {searchTerm && (
                    <p role="status" className="text-sm text-zinc-500 dark:text-zinc-400">
                        {variants.length === 1
                            ? `1 variant matches "${searchTerm}".`
                            : `${variants.length} variants match "${searchTerm}".`}
                    </p>
                )}
            </Card>

            {/* Inventory table */}
            {variants.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {searchTerm
                        ? "No matching product variants found."
                        : "No product variants yet."}
                </p>
            ) : (
                <Card className="overflow-x-auto p-0">
                    <table
                        aria-label="Product variants"
                        className="w-full text-left text-sm"
                    >
                        <thead>
                        <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
                            {[
                                "Product",
                                "Brand",
                                "Category",
                                "Size",
                                "Colour",
                                "SKU",
                                "Barcode",
                                "Stock",
                                "Min. stock",
                                "Location",
                            ].map((heading) => (
                                <th
                                    key={heading}
                                    scope="col"
                                    className="whitespace-nowrap px-6 py-3 font-medium"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                        </thead>

                        <tbody>
                        {variants.map((variant) => (
                            <tr
                                key={variant.id}
                                className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
                            >
                                <td className="px-6 py-3">
                                    <div className="flex flex-col gap-2">
                                        <Link
                                            href={`/products/${variant.product.id}?variantId=${variant.id}`}
                                            className="font-medium text-blue-700 hover:underline dark:text-blue-400"
                                        >
                                            {variant.product.name}
                                        </Link>
                                        <Link
                                            href={`/products/edit/${variant.product.id}`}
                                            aria-label={`Edit product ${variant.product.name}`}
                                            className="self-start text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                                        >
                                            Edit product
                                        </Link>
                                    </div>
                                </td>

                                <td className="px-6 py-3">
                                    {variant.product.brand ?? "-"}
                                </td>

                                <td className="px-6 py-3">
                                    {variant.product.category.name}
                                </td>

                                <td className="px-6 py-3">
                                    {variant.size ?? "-"}
                                </td>

                                <td className="px-6 py-3">
                                    {variant.colour ?? "-"}
                                </td>

                                <td className="px-6 py-3">
                                    <div className="flex flex-col gap-2">
                                        <span>{variant.sku}</span>

                                        <Link
                                            href={`/products/variants/edit/${variant.id}`}
                                            aria-label={`Edit variant ${variant.sku}`}
                                            className="self-start text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                                        >
                                            Edit variant
                                        </Link>
                                    </div>
                                </td>

                                <td className="px-6 py-3">
                                    {variant.barcode ?? "-"}
                                </td>

                                <td className="px-6 py-3 font-medium">
                                    {variant.quantity}
                                </td>

                                <td className="px-6 py-3">
                                    {variant.minimumQuantity}
                                </td>

                                <td className="px-6 py-3">
                                    {variant.shelfLocation}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </Card>
            )}
        </>
    );
}