import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { requireStaff } from "@/server/auth/session";
import { getArchivedProducts } from "@/server/db/inventory-management";

import { ProductRestoreControls } from "@/components/club/product-restore-controls";

import { HistoryNavigation } from "@/components/club/history-navigation";

export const metadata: Metadata = {
    title: "Archived products",
};

export default function ArchivedProductsPage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading archived products...
                    </p>
                }
            >
                <ArchivedProductsContent />
            </Suspense>
        </div>
    );
}

async function ArchivedProductsContent() {
    await requireStaff();

    const products = await getArchivedProducts();

    return (
        <>
            {/* Page heading */}
            <div className="flex flex-col gap-2">
                <Link
                    href="/dashboard"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to catalogue
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Archived products
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Products removed from the active catalogue.
                    Their stock movement history is preserved.
                </p>
            </div>

            <HistoryNavigation active="archived" />

            {/* Empty state */}
            {products.length === 0 ? (
                <Card>
                    <p role="status" className="text-sm text-zinc-500">
                        No archived products.
                    </p>
                </Card>
            ) : (
                <>
                    <p className="text-sm text-zinc-500">
                        {products.length} archived{" "}
                        {products.length === 1 ? "product" : "products"}
                    </p>

                    {products.map((product) => (
                        <Card
                            key={product.id}
                            className="flex flex-col gap-5"
                        >
                            {/* Product information */}
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex flex-col gap-1">
                                    <h2 className="text-xl font-semibold">
                                        {product.name}
                                    </h2>

                                    {product.brand && (
                                        <p className="text-sm text-zinc-500">
                                            {product.brand}
                                        </p>
                                    )}

                                    <p className="text-sm text-zinc-500">
                                        Category: {product.category.name}
                                    </p>

                                    <p className="text-xs text-zinc-500">
                                        Archived on{" "}
                                        {product.deletedAt?.toLocaleString(
                                            "en-DK",
                                            {
                                                timeZone: "Europe/Copenhagen",
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            },
                                        ) ?? "-"}
                                    </p>
                                </div>

                                <div className="flex flex-col items-end gap-3">
    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
        Archived
    </span>

                                    {!product.category.deletedAt && (
                                        <ProductRestoreControls
                                            productId={product.id}
                                            productName={product.name}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Archived parent category */}
                            {product.category.deletedAt && (
                                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                                    The parent category is archived.

                                    <Link
                                        href="/categories"
                                        className="ml-1 font-medium underline"
                                    >
                                        Restore the category first.
                                    </Link>
                                </div>
                            )}

                            {/* Product variants */}
                            <div className="flex flex-col gap-3">
                                <h3 className="text-sm font-semibold">
                                    Product variants
                                </h3>

                                {product.variants.length === 0 ? (
                                    <p className="text-sm text-zinc-500">
                                        No variants.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                            <tr className="border-b border-zinc-200 text-zinc-500">
                                                <th scope="col" className="px-3 py-3 font-medium">
                                                    SKU
                                                </th>
                                                <th scope="col" className="px-3 py-3 font-medium">
                                                    Barcode
                                                </th>
                                                <th scope="col" className="px-3 py-3 font-medium">
                                                    Quantity
                                                </th>
                                                <th scope="col" className="px-3 py-3 font-medium">
                                                    Status
                                                </th>
                                            </tr>
                                            </thead>

                                            <tbody>
                                            {product.variants.map((variant) => (
                                                <tr
                                                    key={variant.id}
                                                    className="border-b border-zinc-100 last:border-0"
                                                >
                                                    <td className="px-3 py-3 font-medium">
                                                        {variant.sku}
                                                    </td>

                                                    <td className="px-3 py-3">
                                                        {variant.barcode ?? "-"}
                                                    </td>

                                                    <td className="px-3 py-3">
                                                        {variant.quantity}
                                                    </td>

                                                    <td className="px-3 py-3 text-zinc-500">
                                                        {variant.deletedAt
                                                            ? "Archived separately"
                                                            : "Hidden with product"}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}
                </>
            )}
        </>
    );
}