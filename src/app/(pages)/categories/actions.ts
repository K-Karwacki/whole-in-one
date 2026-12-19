
"use server";

import { revalidatePath } from "next/cache";

import { createCategory } from "@/server/services/category-service";
import type { CategoryResult } from "@/schemas/category";
import {
    updateCategory,
    deleteCategory,
} from "@/server/services/category-service";

import type {
    CategoryUpdateResult,
    CategoryDeleteResult,
} from "@/schemas/category";
export async function registerCategory(
    formData: FormData,
): Promise<CategoryResult> {
    const value = formData.get("name");

    const result = await createCategory({
        name: typeof value === "string" ? value : "",
    });

    if (result.success) {
        revalidatePath("/categories");
        revalidatePath("/products/register");
    }

    return result;
}

function revalidateCategoryViews() {
    revalidatePath("/categories");
    revalidatePath("/dashboard");
    revalidatePath("/products");
    revalidatePath("/products/register");
    revalidatePath("/products/low-stock");
    revalidatePath("/products/[productId]", "page");
}

export async function renameCategory(
    input: unknown,
): Promise<CategoryUpdateResult> {
    const result = await updateCategory(input);

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}

export async function removeCategory(
    input: unknown,
): Promise<CategoryDeleteResult> {
    const result = await deleteCategory(input);

    if (result.success) {
        revalidateCategoryViews();
    }

    return result;
}