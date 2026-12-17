
"use server";

import { revalidatePath } from "next/cache";

import { createCategory } from "@/server/services/category-service";
import type { CategoryResult } from "@/schemas/category";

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
