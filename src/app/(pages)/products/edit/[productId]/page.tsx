import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductEditForm } from "@/components/club/product-edit-form";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import { getActiveCategories } from "@/server/db/categories";
import { getProductForEditing } from "@/server/db/inventory-management";
import { ProductArchiveControls } from "@/components/club/product-archive-controls";

export const metadata: Metadata = {
    title: "Edit product",
};

export default function EditProductPage({
                                            params,
                                        }: PageProps<"/products/edit/[productId]">) {
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
            <div className="flex flex-col gap-2">
                <Link
                    href="/products"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to products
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
            <Card>
                <ProductEditForm
                    product={product}
                    categories={categories}
                />
            </Card>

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