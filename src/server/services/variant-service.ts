import "server-only";

import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";
import { requireStaff } from "@/server/auth/session";

import {
    variantRegistrationSchema,
    type VariantRegistrationResult,
} from "@/schemas/variant-registration";

import {
    findActiveProductById,
    createInitialVariantRecord,
    recordOpeningStock,
    getInventoryRegistrationConflict,
} from "@/server/db/products";

export async function registerInventoryVariant(
    input: unknown,
): Promise<VariantRegistrationResult> {
    const staff = await requireStaff();

    const parsed = variantRegistrationSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Please check the entered information.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        const variant = await getPrisma().$transaction(
            async (tx) => {
                const product = await findActiveProductById(
                    tx,
                    data.productId,
                );

                if (!product) {
                    return null;
                }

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

                return variant;
            },
            {
                isolationLevel:
                Prisma.TransactionIsolationLevel.Serializable,
            },
        );

        if (!variant) {
            return {
                success: false,
                message: "The selected product is unavailable.",
                fieldErrors: {
                    productId: ["Select an active product."],
                },
            };
        }

        return {
            success: true,
            variantId: variant.id,
            sku: data.sku,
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
            "Variant registration failed:",
            error instanceof Error ? error.name : "UnknownError",
        );

        return {
            success: false,
            message: "Unable to register the variant. Please try again.",
        };
    }
}