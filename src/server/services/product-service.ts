
import "server-only";

import { z } from "zod";

import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";
import { requireStaff } from "@/server/auth/session";

import {
    findActiveCategoryById,
} from "@/server/db/categories";

import {
    createProductRecord,
    createInitialVariantRecord,
    recordOpeningStock,
    getInventoryRegistrationConflict,
} from "@/server/db/products";

import {
    inventoryRegistrationSchema,
    type InventoryRegistrationResult,
} from "@/schemas/product-registration";

export async function registerInventoryProduct(
    input: unknown,
): Promise<InventoryRegistrationResult> {
    const staff = await requireStaff();

    const parsed = inventoryRegistrationSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Check the highlighted fields and try again.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        const product = await getPrisma().$transaction(
            async (tx) => {
                const category = await findActiveCategoryById(
                    tx,
                    data.categoryId,
                );

                if (!category) {
                    return null;
                }

                const product = await createProductRecord(
                    tx,
                    data,
                );

                const variant = await createInitialVariantRecord(
                    tx,
                    product.id,
                    data,
                );

                if (data.initialQuantity > 0) {
                    await recordOpeningStock(
                        tx,
                        variant.id,
                        staff.id,
                        data.initialQuantity,
                    );
                }

                return product;
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );

        if (!product) {
            return {
                success: false,
                message: "The selected category is not available.",
                fieldErrors: {
                    categoryId: [
                        "Select an active category.",
                    ],
                },
            };
        }

        return {
            success: true,
            name: product.name,
        };
    } catch (error) {
        const conflict =
            getInventoryRegistrationConflict(error);

        if (conflict === "SKU_EXISTS") {
            return {
                success: false,
                message: "This SKU is already in use.",
                fieldErrors: {
                    sku: [
                        "Another variant uses this SKU.",
                    ],
                },
            };
        }

        if (conflict === "BARCODE_EXISTS") {
            return {
                success: false,
                message: "This barcode is already in use.",
                fieldErrors: {
                    barcode: [
                        "Another variant uses this barcode.",
                    ],
                },
            };
        }

        if (conflict === "CONCURRENT_CHANGE") {
            return {
                success: false,
                message:
                    "The inventory changed during registration. Please try again.",
            };
        }

        console.error("Product registration failed.", {
            name:
                error instanceof Error
                    ? error.name
                    : "UnknownError",
            code:
                error instanceof Prisma.PrismaClientKnownRequestError
                    ? error.code
                    : undefined,
        });

        return {
            success: false,
            message:
                "Unable to register the product right now. Please try again.",
        };
    }
}
