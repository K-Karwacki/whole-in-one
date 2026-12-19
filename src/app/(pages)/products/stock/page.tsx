import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StockAdjustmentForm } from "@/components/club/stock-adjustment-form";
import { Card } from "@/components/ui/card";
import { requireStaff } from "@/server/auth/session";
import { getInventoryVariants } from "@/server/db/products";

export const metadata: Metadata = {
    title: "Adjust stock",
};

export default function StockAdjustmentPage() {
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
                    Adjust stock
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Add or remove stock for an existing product variant.
                </p>
            </div>

            <Card>
                <Suspense
                    fallback={
                        <p role="status" className="text-sm text-zinc-500">
                            Loading product variants...
                        </p>
                    }
                >
                    <StockAdjustmentContent />
                </Suspense>
            </Card>
        </div>
    );
}

async function StockAdjustmentContent() {
    await requireStaff();

    const variants = await getInventoryVariants();

    if (variants.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <p className="text-sm text-zinc-500">
                    No active product variants are available.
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

    return (
        <StockAdjustmentForm
            variants={variants.map((variant) => ({
                id: variant.id,
                productName: variant.product.name,
                sku: variant.sku,
                quantity: variant.quantity,
            }))}
        />
    );
}
