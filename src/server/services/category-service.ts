
import "server-only";

import { z } from "zod";

import { requireStaff } from "@/server/auth/session";
import { createCategoryRecord } from "@/server/db/categories";

import {
    categorySchema,
    type CategoryResult,
} from "@/schemas/category";

export async function createCategory(
    input: unknown,
): Promise<CategoryResult> {
    await requireStaff();

    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Check the highlighted fields and try again.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const category = await createCategoryRecord(
        parsed.data.name,
    );

    if (!category) {
        return {
            success: false,
            message: "A category with that name already exists.",
            fieldErrors: {
                name: ["This category name already exists."],
            },
        };
    }

    return {
        success: true,
        category,
    };
}
