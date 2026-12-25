import Link from "next/link";
import { Pencil } from "lucide-react";

import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";

import { requireStaff } from "@/server/auth/session";
import { getCatalogOverview } from "@/server/db/dashboard";

import { CategoryManagementControls } from "@/components/club/category-management-controls";
import { ProductArchiveControls } from "@/components/club/product-archive-controls";

type StaffDashboardProps = Pick<
    PageProps<"/dashboard">,
    "searchParams"
>;

export async function StaffDashboard({
                                         searchParams,
                                     }: StaffDashboardProps) {
    await requireStaff();

    const [catalog, params] = await Promise.all([
        getCatalogOverview(),
        searchParams,
    ]);

    const selectedCategoryId =
        typeof params.categoryId === "string"
            ? params.categoryId
            : undefined;

    const selectedCategory =
        catalog.categories.find(
            (category) => category.id === selectedCategoryId,
        ) ??
        catalog.categories.find(
            (category) => category.productCount > 0,
        ) ??
        catalog.categories[0];

    return (
        <>
            {/* Catalog header */}
            <Card className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-semibold tracking-tight">
                        Catalog &amp; Categories
                    </h1>

                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {catalog.categoryCount} categories
                        {" · "}
                        {catalog.productCount} products in shop
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/categories"
                        className={buttonClassName("secondary")}
                    >
                        + Add category
                    </Link>

                    <Link
                        href="/products/register"
                        className={buttonClassName()}
                    >
                        + Add product
                    </Link>
                </div>
            </Card>

            {/* Catalog content */}
            <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
                {/* Category panel */}
                <Card className="overflow-hidden p-0">
                    <div className="flex items-center justify-between gap-2 border-b border-ui-border px-4 py-4">
                        <h2 className="font-semibold">
                            Categories
                        </h2>

                        <span className="text-xs text-zinc-500">
                            {catalog.categoryCount} total
                        </span>
                    </div>

                    {catalog.categories.length === 0 ? (
                        <p className="p-4 text-sm text-zinc-500">
                            No categories yet.
                        </p>
                    ) : (
                        <nav
                            aria-label="Product categories"
                            className="divide-y divide-ui-border"
                        >
                            {catalog.categories.map((category) => {
                                const isSelected =
                                    selectedCategory?.id ===
                                    category.id;

                                return (
                                    <div
                                        key={category.id}
                                        className={`px-3 py-2 transition-colors ${
                                            isSelected
                                                ? "bg-brand-secondary/20"
                                                : "hover:bg-brand-secondary/10"
                                        }`}
                                    >
                                        <CategoryManagementControls
                                            category={{
                                                id: category.id,
                                                name: category.name,
                                            }}
                                        >
                                            <Link
                                                href={`/dashboard?categoryId=${encodeURIComponent(category.id)}`}
                                                aria-current={
                                                    isSelected
                                                        ? "true"
                                                        : undefined
                                                }
                                                className={`flex min-h-12 min-w-0 flex-1 flex-col justify-center gap-1 py-2 ${
                                                    isSelected
                                                        ? "text-brand-text"
                                                        : ""
                                                }`}
                                            >
                                                <span className="break-words text-sm font-semibold">
                                                    {category.name}
                                                </span>

                                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                                    {category.productCount}{" "}
                                                    {category.productCount === 1
                                                        ? "product"
                                                        : "products"}
                                                </span>
                                            </Link>
                                        </CategoryManagementControls>
                                    </div>
                                );
                            })}
                        </nav>
                    )}

                    <div className="border-t border-ui-border p-3">
                        <Link
                            href="/categories"
                            className={buttonClassName(
                                "ghost",
                                "w-full",
                            )}
                        >
                            Manage categories
                        </Link>
                    </div>
                </Card>

                {/* Selected category products */}
                <Card className="min-w-0 overflow-hidden p-0">
                    {selectedCategory ? (
                        <>
                            <div className="flex items-center justify-between gap-3 border-b border-ui-border px-5 py-4">
                                <h2 className="text-lg font-semibold">
                                    {selectedCategory.name}
                                </h2>

                                <span className="text-sm text-zinc-500">
                                    {selectedCategory.productCount}{" "}
                                    {selectedCategory.productCount === 1
                                        ? "product"
                                        : "products"}
                                </span>
                            </div>

                            {selectedCategory.products.length === 0 ? (
                                <div className="flex flex-col items-start gap-4 p-5">
                                    <p className="text-sm text-zinc-500">
                                        No products in this category yet.
                                    </p>

                                    <Link
                                        href="/products/register"
                                        className={buttonClassName(
                                            "secondary",
                                        )}
                                    >
                                        + Add product
                                    </Link>
                                </div>
                            ) : (
                                <div className="divide-y divide-ui-border">
                                    {selectedCategory.products.map(
                                        (product) => (
                                            <div
                                                key={product.id}
                                                className="flex flex-wrap items-center justify-between gap-4 p-5"
                                            >
                                                {/* Product information */}
                                                <div className="min-w-0 flex-1">
                                                    <Link
                                                        href={`/products/${product.id}`}
                                                        className="text-lg font-semibold hover:text-brand-text hover:underline"
                                                    >
                                                        {product.name}
                                                    </Link>

                                                    {product.brand && (
                                                        <p className="mt-1 text-sm text-zinc-500">
                                                            {product.brand}
                                                        </p>
                                                    )}

                                                    <p className="mt-2 text-sm">
                                                        <span className="font-semibold">
                                                            {product.variantCount}
                                                        </span>{" "}

                                                        {product.variantCount === 1
                                                            ? "variant"
                                                            : "variants"}

                                                        {" · "}

                                                        <span className="font-semibold">
                                                            {product.totalStock}
                                                        </span>{" "}

                                                        total stock
                                                    </p>

                                                    {product.shelfLocations.length > 0 && (
                                                        <p className="mt-1 text-sm text-zinc-500">
                                                            Shelf:{" "}
                                                            {product.shelfLocations.join(", ")}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Product management controls */}
                                                <div className="flex flex-wrap items-start gap-2">
                                                    <Link
                                                        href={`/products/edit/${product.id}`}
                                                        aria-label={`Edit ${product.name}`}
                                                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-ui-border bg-background px-4 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-secondary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text"
                                                    >
                                                        <Pencil
                                                            size={16}
                                                            aria-hidden="true"
                                                        />

                                                        Edit
                                                    </Link>

                                                    <ProductArchiveControls
                                                        productId={product.id}
                                                        productName={product.name}
                                                        mode="catalogue"
                                                    />
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="p-5 text-sm text-zinc-500">
                            Create a category to start managing products.
                        </p>
                    )}
                </Card>
            </div>
        </>
    );
}