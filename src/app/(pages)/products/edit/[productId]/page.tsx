import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductEditForm } from "@/components/club/product-edit-form";
import { ProductArchiveControls } from "@/components/club/product-archive-controls";

import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";

import { requireStaff } from "@/server/auth/session";
import { getActiveCategories } from "@/server/db/categories";
import { getProductForEditing } from "@/server/db/inventory-management";
import {
    managementActionClassName,
    ManagementActionContent,
} from "@/components/ui/management-action";

export const metadata: Metadata = {
    title: "Edit product",
};

export default function EditProductPage({
                                            params,
                                        }: PageProps<"/products/edit/[productId]">) {
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8">
            <div className="flex flex-col gap-2">
                <Link
                    href="/dashboard"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to catalogue
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Edit product
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Update information shared by all variants of this product.
                </p>
            </div>

            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading product...
                    </p>
                }
            >
                <EditProductContent params={params} />
            </Suspense>
        </div>
    );
}

async function EditProductContent({
                                      params,
                                  }: Pick<PageProps<"/products/edit/[productId]">, "params">) {
    await requireStaff();

    const { productId } = await params;

    const [product, categories] = await Promise.all([
        getProductForEditing(productId),
        getActiveCategories(),
    ]);

    if (!product) {
        notFound();
    }

    return (
        <>
            {/* Edit product information */}

            <Card className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold">
                    Product information
                </h2>

                <ProductEditForm
                    product={product}
                    categories={categories}
                />
            </Card>

            {/* Manage product variants */}

            <Card className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                        Product variants
                    </h2>

                    <Link
                        href={`/products/variants/register?productId=${encodeURIComponent(product.id)}`}
                        className={buttonClassName()}
                    >
                        + Add variant
                    </Link>
                </div>

                {product.variants.length === 0 ? (
                    <p className="text-sm text-zinc-500">
                        No active variants.
                    </p>
                ) : (
                    <div className="divide-y divide-ui-border">
                        {product.variants.map((variant) => (
                            <div
                                key={variant.id}
                                className="flex flex-wrap items-center justify-between gap-4 py-4"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">
                                        {variant.sku}
                                    </p>

                                    <p className="mt-1 text-sm text-zinc-500">
                                        Size: {variant.size ?? "-"}
                                        {" · "}
                                        Colour: {variant.colour ?? "-"}
                                    </p>

                                    <p className="mt-1 text-sm text-zinc-500">
                                        Barcode: {variant.barcode ?? "-"}
                                    </p>

                                    <p className="mt-2 text-sm">
                                        <span className="font-semibold">
                                            {variant.quantity}
                                        </span>{" "}
                                        in stock
                                        {" · "}
                                        Shelf: {variant.shelfLocation}
                                    </p>
                                </div>

                                <Link
                                    href={`/products/variants/edit/${variant.id}`}
                                    aria-label={`Edit variant ${variant.sku}`}
                                    className={managementActionClassName("edit")}
                                >
                                    <ManagementActionContent action="edit" />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Delete product */}

            <Card className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold text-red-600 dark:text-red-400">
                    Delete product
                </h2>

                <ProductArchiveControls
                    productId={product.id}
                    productName={product.name}
                />
            </Card>
        </>
    );
}