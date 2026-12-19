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

export default function RegisterVariantPage() {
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
                    Register variant
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Add a new variant to an existing product.
                </p>
            </div>

            <Card>
                <Suspense
                    fallback={
                        <p role="status" className="text-sm text-zinc-500">
                            Loading products...
                        </p>
                    }
                >
                    <VariantRegistrationContent />
                </Suspense>
            </Card>
        </div>
    );
}

async function VariantRegistrationContent() {
    await requireStaff();

    const products = await getProductsForVariantRegistration();

    if (products.length === 0) {
        return (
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
        );
    }

    return <VariantRegistrationForm products={products} />;
}