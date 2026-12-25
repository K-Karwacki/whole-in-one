import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { VariantRegistrationForm } from "@/components/club/variant-registration-form";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import { getProductsForVariantRegistration } from "@/server/db/products";

export const metadata: Metadata = {
    title: "Register variant",
};

export default function RegisterVariantPage({
                                                searchParams,
                                            }: PageProps<"/products/variants/register">) {
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading products...
                    </p>
                }
            >
                <VariantRegistrationContent
                    searchParams={searchParams}
                />
            </Suspense>
        </div>
    );
}

async function VariantRegistrationContent({
                                              searchParams,
                                          }: Pick<PageProps<"/products/variants/register">, "searchParams">) {
    await requireStaff();

    const [{ productId }, products] = await Promise.all([
        searchParams,
        getProductsForVariantRegistration(),
    ]);

    const selectedProduct =
        typeof productId === "string"
            ? products.find(
                (product) => product.id === productId,
            )
            : undefined;

    return (
        <>
            <div className="flex flex-col gap-2">
                <Link
                    href={
                        selectedProduct
                            ? `/products/edit/${selectedProduct.id}`
                            : "/dashboard"
                    }
                    className="self-start text-sm font-medium hover:underline"
                >
                    {selectedProduct
                        ? "Back to edit product"
                        : "Back to catalogue"}
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Register variant
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Add a new variant to an existing product.
                </p>
            </div>

            <Card className="flex flex-col gap-4">
                {products.length === 0 ? (
                    <div className="flex flex-col gap-4">
                        <p className="text-sm text-zinc-500">
                            No active products are available.
                            Register a product before adding a variant.
                        </p>

                        <Link
                            href="/products/register"
                            className="self-start text-sm font-medium hover:underline"
                        >
                            Register a product
                        </Link>
                    </div>
                ) : (
                    <>
                        {productId !== undefined && !selectedProduct && (
                            <p
                                role="status"
                                className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
                            >
                                The selected product is unavailable.
                                Please select an active product.
                            </p>
                        )}

                        <VariantRegistrationForm
                            key={selectedProduct?.id ?? "unselected"}
                            products={products}
                            defaultProductId={selectedProduct?.id}
                        />
                    </>
                )}
            </Card>
        </>
    );
}