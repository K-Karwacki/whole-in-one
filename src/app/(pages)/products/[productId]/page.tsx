import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";
import { StockAdjustmentForm } from "@/components/club/stock-adjustment-form";
import { StockHistoryTable } from "@/components/club/stock-history-table";

import { requireStaff } from "@/server/auth/session";
import { getProductDetails } from "@/server/db/inventory-management";
import { getStockMovementHistory } from "@/server/db/stock";

export const metadata: Metadata = {
    title: "Product details",
};

export default function ProductDetailsPage({
                                               params,
                                               searchParams,
                                           }: PageProps<"/products/[productId]">) {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading product details...
                    </p>
                }
            >
                <ProductDetailsContent
                    params={params}
                    searchParams={searchParams}
                />
            </Suspense>
        </div>
    );
}

async function ProductDetailsContent({
                                         params,
                                         searchParams,
                                     }: Pick<
    PageProps<"/products/[productId]">,
    "params" | "searchParams"
>) {
    await requireStaff();

    const { productId } = await params;
    const { variantId } = await searchParams;

    const [product, movements] = await Promise.all([
        getProductDetails(productId),
        getStockMovementHistory(productId),
    ]);

    if (!product) {
        notFound();
    }

    const selectedVariantId =
        typeof variantId === "string" &&
        product.variants.some(
            (variant) => variant.id === variantId,
        )
            ? variantId
            : "";

    return (
        <>
            {/* Product information */}
            <div className="flex flex-col gap-3">
                <Link
                    href="/products"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to products
                </Link>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {product.name}
                    </h1>

                    <Link
                        href={`/products/edit/${product.id}`}
                        className={buttonClassName()}
                    >
                        Edit product
                    </Link>
                </div>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {product.brand
                        ? `${product.brand} · ${product.category.name}`
                        : product.category.name}
                </p>
            </div>

            {/* Product variants */}
            <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold">
                    Product variants
                </h2>

                {product.variants.length === 0 ? (
                    <Card>
                        <p className="text-sm text-zinc-500">
                            No active variants.
                        </p>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {product.variants.map((variant) => (
                            <Card key={variant.id}>
                                <div className="flex flex-col gap-4">
                                    <h3 className="text-lg font-semibold">
                                        {variant.sku}
                                    </h3>

                                    <dl className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <dt className="text-zinc-500">Size</dt>
                                            <dd>{variant.size ?? "-"}</dd>
                                        </div>

                                        <div>
                                            <dt className="text-zinc-500">Colour</dt>
                                            <dd>{variant.colour ?? "-"}</dd>
                                        </div>

                                        <div>
                                            <dt className="text-zinc-500">Current stock</dt>
                                            <dd className="text-2xl font-semibold">
                                                {variant.quantity}
                                            </dd>
                                        </div>

                                        <div>
                                            <dt className="text-zinc-500">Minimum stock</dt>
                                            <dd>{variant.minimumQuantity}</dd>
                                        </div>

                                        <div>
                                            <dt className="text-zinc-500">Shelf location</dt>
                                            <dd>{variant.shelfLocation}</dd>
                                        </div>

                                        <div>
                                            <dt className="text-zinc-500">Barcode</dt>
                                            <dd className="break-all">
                                                {variant.barcode ?? "-"}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="flex flex-wrap gap-3">
                                        <Link
                                            href={`/products/${product.id}?variantId=${variant.id}#adjust-stock`}
                                            className={buttonClassName()}
                                        >
                                            Adjust stock
                                        </Link>

                                        <Link
                                            href={`/products/variants/edit/${variant.id}`}
                                            className="self-center text-sm font-medium hover:underline"
                                        >
                                            Edit variant
                                        </Link>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            {/* Direct stock adjustment */}
            {product.variants.length > 0 && (
                <section
                    id="adjust-stock"
                    className="flex scroll-mt-24 flex-col gap-4"
                >
                    <h2 className="text-xl font-semibold">
                        Adjust stock
                    </h2>

                    <Card>
                        <StockAdjustmentForm
                            key={`${product.id}:${selectedVariantId}`}
                            initialVariantId={selectedVariantId}
                            variants={product.variants.map((variant) => ({
                                id: variant.id,
                                productName: product.name,
                                sku: variant.sku,
                                quantity: variant.quantity,
                            }))}
                        />
                    </Card>
                </section>
            )}

            {/* Product-specific stock history */}
            <section className="flex flex-col gap-4">
                <h2 className="text-xl font-semibold">
                    Stock movement history
                </h2>

                <StockHistoryTable
                    movements={movements}
                    showProduct={false}
                />
            </section>
        </>
    );
}