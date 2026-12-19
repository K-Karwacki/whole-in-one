import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CategoryRegistrationForm } from "@/components/club/category-registration-form";
import { CategoryManagementControls } from "@/components/club/category-management-controls";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import { getActiveCategories } from "@/server/db/categories";

export const metadata: Metadata = {
    title: "Categories",
};

export default function CategoriesPage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading categories...
                    </p>
                }
            >
                <CategoriesContent />
            </Suspense>
        </div>
    );
}

async function CategoriesContent() {
    await requireStaff();

    const categories = await getActiveCategories();

    return (
        <>
            <div className="flex flex-col gap-2">
                <Link
                    href="/dashboard"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to dashboard
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Categories
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Organise your products into categories.
                </p>
            </div>

            <Card className="flex flex-col gap-5">
                <h2 className="text-xl font-semibold">
                    Create category
                </h2>

                <CategoryRegistrationForm />
            </Card>

            <Card className="flex flex-col gap-5">
                <h2 className="text-xl font-semibold">
                    Existing categories
                </h2>

                {categories.length === 0 ? (
                    <p
                        role="status"
                        className="text-sm text-zinc-500 dark:text-zinc-400"
                    >
                        No categories yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {categories.map((category) => (
                            <li
                                key={category.id}
                                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start sm:justify-between"
                            >
                                <p className="pt-2 text-sm font-medium">
                                    {category.name}
                                </p>

                                <div className="w-full sm:max-w-xs">
                                    <CategoryManagementControls
                                        category={category}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </>
    );
}