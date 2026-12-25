import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { VariantEditForm } from "@/components/club/variant-edit-form";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import { getVariantForEditing } from "@/server/db/inventory-management";

export const metadata: Metadata = {
    title: "Edit variant",
};

export default function EditVariantPage({
                                            params,
                                        }: PageProps<"/products/variants/edit/[variantId]">) {
    return (
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading variant...
                    </p>
                }
            >
                <EditVariantContent params={params} />
            </Suspense>
        </div>
    );
}

async function EditVariantContent({
                                      params,
                                  }: Pick<
    PageProps<"/products/variants/edit/[variantId]">,
    "params"
>) {
    await requireStaff();

    const { variantId } = await params;

    const variant = await getVariantForEditing(variantId);

    if (!variant) {
        notFound();
    }

    return (
        <>
            {/* Page heading and return navigation */}

            <div className="flex flex-col gap-2">
                <Link
                    href={`/products/edit/${variant.product.id}`}
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to edit product
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Edit variant
                </h1>
            </div>

            {/* Parent product information */}

            <div className="flex flex-col gap-1">
                <h2 className="text-xl font-semibold">
                    {variant.product.name}
                </h2>

                {variant.product.brand && (
                    <p className="text-sm text-zinc-500">
                        {variant.product.brand}
                    </p>
                )}
            </div>

            {/* Variant editing form */}

            <Card>
                <VariantEditForm variant={variant} />
            </Card>
        </>
    );
}