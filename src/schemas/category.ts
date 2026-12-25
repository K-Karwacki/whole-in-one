import { z } from "zod";

export const CATEGORY_NAME_MAX_LENGTH = 100;

export const categorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a category name.")
        .max(
            CATEGORY_NAME_MAX_LENGTH,
            "Use at most 100 characters.",
        ),
});

export type CategoryInput = z.input<typeof categorySchema>;

export type CategoryResult =
    | {
    success: true;
    category: {
        id: string;
        name: string;
    };
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof CategoryInput, string[]>
    >;
};

// Category update
export const categoryUpdateSchema = categorySchema.extend({
    categoryId: z
        .string()
        .trim()
        .min(1, "Select a category."),
});

export type CategoryUpdateInput = z.input<
    typeof categoryUpdateSchema
>;

export type CategoryUpdateResult =
    | {
    success: true;
    category: {
        id: string;
        name: string;
    };
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof CategoryUpdateInput, string[]>
    >;
};

// Category deletion
export const categoryDeleteSchema = z.object({
    categoryId: z
        .string()
        .trim()
        .min(1, "Select a category."),
});

export type CategoryDeleteInput = z.input<
    typeof categoryDeleteSchema
>;

export type CategoryDeleteResult =
    | {
    success: true;
    categoryId: string;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof CategoryDeleteInput, string[]>
    >;
};

// Category restoration

export const categoryRestoreSchema = categoryDeleteSchema;

export type CategoryRestoreInput = z.input<
    typeof categoryRestoreSchema
>;

export type CategoryRestoreResult = CategoryDeleteResult;