
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ProductRegistrationForm } from "@/components/club/product-registration-form";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import { getActiveCategories } from "@/server/db/categories";

export const metadata: Metadata = {
    title: "Register product",
};

export default function RegisterProductPage() {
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
                    Register product
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Add a product and its first variant to the inventory.
                </p>
            </div>

            <Card>
                <Suspense
                    fallback={
                        <p role="status" className="text-sm text-zinc-500">
                            Loading categories...
                        </p>
                    }
                >
                    <RegistrationContent />
                </Suspense>
            </Card>
        </div>
    );
}

async function RegistrationContent() {
    await requireStaff();

    const categories = await getActiveCategories();


    if (categories.length === 0) {
        return (
            <div className="flex flex-col gap-3">
                <p role="status" className="text-sm text-zinc-500">
                    No categories are available. Create a category
                    before registering a product.
                </p>

                <Link
                    href="/categories"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Create a category
                </Link>
            </div>
        );
    }

    return (
        <ProductRegistrationForm categories={categories} />
    );
}
