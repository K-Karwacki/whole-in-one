import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import {
    managementActionClassName,
    ManagementActionContent,
} from "@/components/ui/management-action";
import { StockQuantityControl } from "@/components/club/stock-quantity-control";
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
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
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
                    <div className="flex flex-col gap-1">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {product.name}
                        </h1>

                        <p className="text-sm text-zinc-500">
                            {product.brand
                                ? `${product.brand} · ${product.category.name}`
                                : product.category.name}
                        </p>
                    </div>

                    <Link
                        href={`/products/edit/${product.id}`}
                        className={managementActionClassName("edit")}
                    >
                        <ManagementActionContent
                            action="edit"
                            label="Edit product"
                        />
                    </Link>
                </div>
            </div>

            {/* Product variants */}
            <section
                id="adjust-stock"
                className="flex scroll-mt-24 flex-col gap-4"
            >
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
                    <div className="grid gap-4 lg:grid-cols-2">
                        {product.variants.map((variant) => (
                            <Card
                                key={variant.id}
                                id={`variant-${variant.id}`}
                                className={`flex flex-col gap-4 p-5 ${
                                    selectedVariantId === variant.id
                                        ? "border-brand-secondary"
                                        : ""
                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-lg font-semibold">
                                        {variant.sku}
                                    </h3>

                                    <Link
                                        href={`/products/variants/edit/${variant.id}`}
                                        aria-label={`Edit variant ${variant.sku}`}
                                        className={managementActionClassName("edit")}
                                    >
                                        <ManagementActionContent
                                            action="edit"
                                            label="Edit variant"
                                        />
                                    </Link>
                                </div>

                                <p className="text-sm text-zinc-500">
                                    Size: {variant.size ?? "-"}
                                    {" · "}
                                    Colour: {variant.colour ?? "-"}
                                </p>

                                {/* Direct stock control */}
                                <div className="border-y border-ui-border">
                                    <StockQuantityControl
                                        variantId={variant.id}
                                        sku={variant.sku}
                                        quantity={variant.quantity}
                                        minimumQuantity={
                                            variant.minimumQuantity
                                        }
                                    />
                                </div>

                                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                    <div>
                                        <dt className="text-zinc-500">
                                            Shelf location
                                        </dt>

                                        <dd className="font-medium">
                                            {variant.shelfLocation}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-zinc-500">
                                            Barcode
                                        </dt>

                                        <dd className="break-all font-medium">
                                            {variant.barcode ?? "-"}
                                        </dd>
                                    </div>
                                </dl>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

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