import "server-only";

import { z } from "zod";
import {
    Prisma,
    type PrismaClient,
} from "@/generated/prisma/client";

import {
    stockAdjustmentSchema,
    type StockAdjustmentResult,
} from "@/schemas/stock-adjustment";

import {
    findActiveVariantForStockAdjustment,
    updateVariantStock,
    createStockMovement,
} from "@/server/db/stock";

export async function executeStockAdjustment(
    input: unknown,
    staffId: string,
    getClient: () => PrismaClient,
): Promise<StockAdjustmentResult> {
    const parsed = stockAdjustmentSchema.safeParse(input);

    if (!parsed.success) {
        return {
            success: false,
            message: "Please check the entered information.",
            fieldErrors: z.flattenError(parsed.error).fieldErrors,
        };
    }

    const data = parsed.data;

    try {
        return await getClient().$transaction(
            async (tx): Promise<StockAdjustmentResult> => {
                const variant = await updateVariantStock(
                    tx,
                    data.variantId,
                    data.quantityChange,
                );

                if (!variant) {
                    const currentVariant =
                        await findActiveVariantForStockAdjustment(
                            tx,
                            data.variantId,
                        );

                    if (!currentVariant) {
                        return {
                            success: false,
                            message: "The selected variant is unavailable.",
                            fieldErrors: {
                                variantId: [
                                    "Select an active variant.",
                                ],
                            },
                        };
                    }

                    if (data.quantityChange < 0) {
                        return {
                            success: false,
                            message: "Insufficient stock.",
                            fieldErrors: {
                                quantityChange: [
                                    `Only ${currentVariant.quantity} items are available.`,
                                ],
                            },
                        };
                    }

                    return {
                        success: false,
                        message:
                            "The adjustment exceeds the supported stock quantity.",
                        fieldErrors: {
                            quantityChange: [
                                "Enter a smaller adjustment.",
                            ],
                        },
                    };
                }

                await createStockMovement(
                    tx,
                    variant.id,
                    staffId,
                    data.quantityChange,
                );

                return {
                    success: true,
                    variantId: variant.id,
                    quantity: variant.quantity,
                    quantityChange: data.quantityChange,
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
                message:
                    "Another stock adjustment occurred. Please try again.",
            };
        }

        console.error(
            "Stock adjustment failed:",
            error instanceof Error
                ? error.name
                : "UnknownError",
        );

        return {
            success: false,
            message:
                "Unable to adjust stock. Please try again.",
        };
    }
}