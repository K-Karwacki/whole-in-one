import "server-only";

import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";
import { requireStaff } from "@/server/auth/session";

import {
    createCategoryRecord,
    updateCategoryRecord,
    archiveCategoryRecord,
    findActiveCategoryById,
} from "@/server/db/categories";

import {
    categorySchema,
    categoryUpdateSchema,
    categoryDeleteSchema,
    type CategoryResult,
    type CategoryUpdateResult,
    type CategoryDeleteResult,
} from "@/schemas/category";

import { restoreCategoryRecord } from "@/server/db/categories";

import {
    categoryRestoreSchema,
    type CategoryRestoreResult,
} from "@/schemas/category";

import { findCategoryByNameIncludingArchived } from "@/server/db/categories";

// Create category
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
        const existingCategory =
            await findCategoryByNameIncludingArchived(
                parsed.data.name,
            );

        if (existingCategory?.deletedAt) {
            return {
                success: false,
                message:
                    "This category is archived. Restore it from Archived categories instead.",
                fieldErrors: {
                    name: ["This category is currently archived."],
                },
            };
        }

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

// Update category
export async function updateCategory(
    input: unknown,
): Promise<CategoryUpdateResult> {
    await requireStaff();

    const parsed = categoryUpdateSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Check the highlighted fields and try again.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        const category = await getPrisma().$transaction(
            async (tx) =>
                updateCategoryRecord(
                    tx,
                    data.categoryId,
                    data.name,
                ),
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );

        if (!category) {
            return {
                success: false,
                message: "The selected category is unavailable.",
            };
        }

        return {
            success: true,
            category,
        };
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
        ) {
            if (error.code === "P2002") {
                return {
                    success: false,
                    message: "A category with that name already exists.",
                    fieldErrors: {
                        name: ["This category name already exists."],
                    },
                };
            }

            if (error.code === "P2034") {
                return {
                    success: false,
                    message: "A concurrent change occurred. Please try again.",
                };
            }
        }

        console.error(
            "Category update failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to update the category. Please try again.",
        };
    }
}

// Soft-delete category
export async function deleteCategory(
    input: unknown,
): Promise<CategoryDeleteResult> {
    await requireStaff();

    const parsed = categoryDeleteSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Select a valid category.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const { categoryId } = parsed.data;

    try {
        return await getPrisma().$transaction(
            async (tx): Promise<CategoryDeleteResult> => {
                const archived = await archiveCategoryRecord(
                    tx,
                    categoryId,
                );

                if (!archived) {
                    const category = await findActiveCategoryById(
                        tx,
                        categoryId,
                    );

                    if (!category) {
                        return {
                            success: false,
                            message: "The selected category is unavailable.",
                        };
                    }

                    return {
                        success: false,
                        message:
                            "This category contains active products. Move or archive them before deleting the category.",
                    };
                }

                return {
                    success: true,
                    categoryId,
                };
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2034"
        ) {
            return {
                success: false,
                message: "A concurrent change occurred. Please try again.",
            };
        }

        console.error(
            "Category deletion failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to delete the category. Please try again.",
        };
    }
}

export async function restoreCategory(
    input: unknown,
): Promise<CategoryRestoreResult> {
    await requireStaff();

    const parsed = categoryRestoreSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Invalid category.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const { categoryId } = parsed.data;

    try {
        const restored = await getPrisma().$transaction(
            async (tx) => {
                return restoreCategoryRecord(tx, categoryId);
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );

        if (!restored) {
            return {
                success: false,
                message: "This category is not archived or no longer exists.",
            };
        }

        return {
            success: true,
            categoryId,
        };
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2034"
        ) {
            return {
                success: false,
                message:
                    "The category was changed by another operation. Please try again.",
            };
        }

        console.error("Category restoration failed.", error);

        return {
            success: false,
            message: "Unable to restore the category. Please try again.",
        };
    }
}