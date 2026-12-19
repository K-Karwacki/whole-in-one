import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { requireStaff } from "@/server/auth/session";
import { getLowStockVariants } from "@/server/db/stock";

export const metadata: Metadata = {
    title: "Low-stock overview",
};

export default function LowStockPage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
            <div className="flex flex-col gap-2">
                <Link
                    href="/products"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to products
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Low-stock overview
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Product variants below their minimum stock quantity.
                </p>
            </div>

            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading low-stock variants...
                    </p>
                }
            >
                <LowStockContent />
            </Suspense>
        </div>
    );
}

async function LowStockContent() {
    await requireStaff();

    const variants = await getLowStockVariants();

    if (variants.length === 0) {
        return (
            <Card>
                <p className="text-sm text-green-700 dark:text-green-400">
                    All active product variants meet their minimum stock levels.
                </p>
            </Card>
        );
    }

    return (
        <>
            <p className="text-sm font-medium">
                {variants.length === 1
                    ? "1 product variant requires attention."
                    : `${variants.length} product variants require attention.`}
            </p>

            <Card className="overflow-x-auto p-0">
                <table
                    aria-label="Low-stock product variants"
                    className="w-full text-left text-sm"
                >
                    <thead>
                    <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
                        {[
                            "Product",
                            "Category",
                            "SKU",
                            "Size",
                            "Colour",
                            "Stock",
                            "Min. stock",
                            "Location",
                            "Status",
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
                                <p className="font-medium">
                                    {variant.product.name}
                                </p>

                                {variant.product.brand && (
                                    <p className="text-xs text-zinc-500">
                                        {variant.product.brand}
                                    </p>
                                )}
                            </td>

                            <td className="px-6 py-3">
                                {variant.product.category.name}
                            </td>

                            <td className="whitespace-nowrap px-6 py-3">
                                {variant.sku}
                            </td>

                            <td className="px-6 py-3">
                                {variant.size ?? "-"}
                            </td>

                            <td className="px-6 py-3">
                                {variant.colour ?? "-"}
                            </td>

                            <td className="px-6 py-3 font-semibold">
                                {variant.quantity}
                            </td>

                            <td className="px-6 py-3">
                                {variant.minimumQuantity}
                            </td>

                            <td className="px-6 py-3">
                                {variant.shelfLocation}
                            </td>

                            <td className="whitespace-nowrap px-6 py-3">
                                {variant.quantity === 0 ? (
                                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      Out of stock
                    </span>
                                ) : (
                                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                      Low stock
                    </span>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </Card>
        </>
    );
}