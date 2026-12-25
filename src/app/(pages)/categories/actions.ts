"use server";

import { revalidatePath } from "next/cache";

import {
    createCategory,
    updateCategory,
    deleteCategory,
    restoreCategory,
} from "@/server/services/category-service";

import type {
    CategoryResult,
    CategoryUpdateResult,
    CategoryDeleteResult,
    CategoryRestoreResult,
} from "@/schemas/category";

function revalidateCategoryViews() {
    revalidatePath("/categories");
    revalidatePath("/dashboard");
    revalidatePath("/products");
    revalidatePath("/products/register");
    revalidatePath("/products/archived");
    revalidatePath("/products/low-stock");
    revalidatePath("/products/[productId]", "page");
}

// Create category
export async function registerCategory(
    formData: FormData,
): Promise<CategoryResult> {
    const value = formData.get("name");

    const result = await createCategory({
        name: typeof value === "string" ? value : "",
    });

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}

// Rename category
export async function renameCategory(
    input: unknown,
): Promise<CategoryUpdateResult> {
    const result = await updateCategory(input);

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}

// Delete category
export async function removeCategory(
    input: unknown,
): Promise<CategoryDeleteResult> {
    const result = await deleteCategory(input);

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}

// Restore category
export async function restoreArchivedCategory(
    input: unknown,
): Promise<CategoryRestoreResult> {
    const result = await restoreCategory(input);

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}