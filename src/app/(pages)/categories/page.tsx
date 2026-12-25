import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CategoryRegistrationForm } from "@/components/club/category-registration-form";
import { CategoryManagementControls } from "@/components/club/category-management-controls";
import { Card } from "@/components/ui/card";

import { requireStaff } from "@/server/auth/session";
import {
    getActiveCategories,
    getArchivedCategories,
} from "@/server/db/categories";
import { CategoryRestoreControls } from "@/components/club/category-restore-controls";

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

    const [categories, archivedCategories] = await Promise.all([
        getActiveCategories(),
        getArchivedCategories(),
    ]);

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

            {/* Create category */}
            <Card className="flex flex-col gap-5">
                <h2 className="text-xl font-semibold">
                    Create category
                </h2>

                <CategoryRegistrationForm />
            </Card>

            {/* Active categories */}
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

            {/* Archived categories */}
            <Card className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold">
                        Archived categories
                    </h2>

                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Categories removed from the active catalogue.
                    </p>
                </div>

                {archivedCategories.length === 0 ? (
                    <p
                        role="status"
                        className="text-sm text-zinc-500 dark:text-zinc-400"
                    >
                        No archived categories.
                    </p>
                ) : (
                    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {archivedCategories.map((category) => (
                            <li
                                key={category.id}
                                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex flex-col gap-1">
                                    <p className="text-sm font-medium">
                                        {category.name}
                                    </p>

                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Archived on{" "}
                                        {category.deletedAt?.toLocaleString(
                                            "en-DK",
                                            {
                                                timeZone: "Europe/Copenhagen",
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            },
                                        ) ?? "-"}
                                    </p>
                                </div>

                                <CategoryRestoreControls
                                    categoryId={category.id}
                                    categoryName={category.name}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </>
    );
}