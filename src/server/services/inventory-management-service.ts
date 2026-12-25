import "server-only";

import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";
import { requireStaff } from "@/server/auth/session";

import {
    productUpdateSchema,
    variantUpdateSchema,
    type ProductUpdateResult,
    type VariantUpdateResult,
} from "@/schemas/inventory-update";

import {
    updateProductRecord,
    updateVariantRecord,
} from "@/server/db/inventory-management";

import { findActiveCategoryById } from "@/server/db/categories";
import { getInventoryRegistrationConflict } from "@/server/db/products";

import {
    productArchiveSchema,
    productRestoreSchema,
    type ProductArchiveResult,
    type ProductRestoreResult,
} from "@/schemas/inventory-update";

import {
    archiveProductRecord,
    findArchivedProductForRestoration,
    restoreProductRecord,
} from "@/server/db/inventory-management";

import {
    findActiveProductById,
} from "@/server/db/products";

// Update product information
export async function updateInventoryProduct(
    input: unknown,
): Promise<ProductUpdateResult> {
    await requireStaff();

    const parsed = productUpdateSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Check the highlighted fields and try again.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        return await getPrisma().$transaction(
            async (tx): Promise<ProductUpdateResult> => {
                const category = await findActiveCategoryById(
                    tx,
                    data.categoryId,
                );

                if (!category) {
                    return {
                        success: false,
                        message: "The selected category is unavailable.",
                        fieldErrors: {
                            categoryId: ["Select an active category."],
                        },
                    };
                }

                const product = await updateProductRecord(tx, data);

                if (!product) {
                    return {
                        success: false,
                        message: "The selected product is unavailable.",
                    };
                }

                return {
                    success: true,
                    productId: product.id,
                    name: product.name,
                };
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );
    } catch (error) {
        const conflict = getInventoryRegistrationConflict(error);

        if (conflict === "CONCURRENT_CHANGE") {
            return {
                success: false,
                message: "A concurrent change occurred. Please try again.",
            };
        }

        console.error(
            "Product update failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to update the product. Please try again.",
        };
    }
}

// Update variant information
export async function updateInventoryVariant(
    input: unknown,
): Promise<VariantUpdateResult> {
    await requireStaff();

    const parsed = variantUpdateSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Check the highlighted fields and try again.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        const variant = await getPrisma().$transaction(
            async (tx) => updateVariantRecord(tx, data),
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );

        if (!variant) {
            return {
                success: false,
                message: "The selected variant is unavailable.",
            };
        }

        return {
            success: true,
            variantId: variant.id,
            sku: variant.sku,
        };
    } catch (error) {
        const conflict = getInventoryRegistrationConflict(error);

        if (conflict === "SKU_EXISTS") {
            return {
                success: false,
                message: "This SKU already exists.",
                fieldErrors: {
                    sku: ["Enter a unique SKU."],
                },
            };
        }

        if (conflict === "BARCODE_EXISTS") {
            return {
                success: false,
                message: "This barcode already exists.",
                fieldErrors: {
                    barcode: ["Enter a unique barcode."],
                },
            };
        }

        if (conflict === "CONCURRENT_CHANGE") {
            return {
                success: false,
                message: "A concurrent change occurred. Please try again.",
            };
        }

        console.error(
            "Variant update failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to update the variant. Please try again.",
        };
    }
}

export async function archiveInventoryProduct(
    input: unknown,
): Promise<ProductArchiveResult> {
    await requireStaff();

    const parsed = productArchiveSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Select a valid product.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const { productId } = parsed.data;

    try {
        return await getPrisma().$transaction(
            async (tx): Promise<ProductArchiveResult> => {
                const product = await archiveProductRecord(
                    tx,
                    productId,
                );

                if (!product) {
                    const activeProduct = await findActiveProductById(
                        tx,
                        productId,
                    );

                    if (!activeProduct) {
                        return {
                            success: false,
                            message: "The selected product is unavailable.",
                        };
                    }

                    return {
                        success: false,
                        message:
                            "This product still has stock. All active variants must have zero stock before deletion.",
                    };
                }

                return {
                    success: true,
                    productId: product.id,
                    name: product.name,
                };
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );
    } catch (error) {
        const conflict = getInventoryRegistrationConflict(error);

        if (conflict === "CONCURRENT_CHANGE") {
            return {
                success: false,
                message: "A concurrent change occurred. Please try again.",
            };
        }

        console.error(
            "Product deletion failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to delete the product. Please try again.",
        };
    }
}

// Restore archived product

export async function restoreInventoryProduct(
    input: unknown,
): Promise<ProductRestoreResult> {
    await requireStaff();

    const parsed = productRestoreSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Select a valid product.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const { productId } = parsed.data;

    try {
        return await getPrisma().$transaction(
            async (tx): Promise<ProductRestoreResult> => {
                const product =
                    await findArchivedProductForRestoration(
                        tx,
                        productId,
                    );

                if (!product) {
                    return {
                        success: false,
                        message:
                            "This product is not archived or no longer exists.",
                    };
                }

                if (product.category.deletedAt) {
                    return {
                        success: false,
                        message:
                            "The parent category is archived. Restore the category first.",
                    };
                }

                const restored = await restoreProductRecord(
                    tx,
                    productId,
                );

                if (!restored) {
                    return {
                        success: false,
                        message:
                            "The product could not be restored. Please refresh and try again.",
                    };
                }

                return {
                    success: true,
                    productId: product.id,
                    name: product.name,
                };
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );
    } catch (error) {
        const conflict = getInventoryRegistrationConflict(error);

        if (conflict === "CONCURRENT_CHANGE") {
            return {
                success: false,
                message:
                    "A concurrent change occurred. Please try again.",
            };
        }

        console.error(
            "Product restoration failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message:
                "Unable to restore the product. Please try again.",
        };
    }
}