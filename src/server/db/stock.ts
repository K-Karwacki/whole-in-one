import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";

const POSTGRES_INTEGER_MAX = 2_147_483_647;

function activeVariantWhere(
    variantId: string,
): Prisma.VariantWhereInput {
    return {
        id: variantId,
        deletedAt: null,
        product: {
            deletedAt: null,
            category: {
                deletedAt: null,
            },
        },
    };
}

// Find an active variant for stock adjustment

export async function findActiveVariantForStockAdjustment(
    tx: Prisma.TransactionClient,
    variantId: string,
) {
    return tx.variant.findFirst({
        where: activeVariantWhere(variantId),
        select: {
            id: true,
            quantity: true,
        },
    });
}

// Update the current stock quantity

export async function updateVariantStock(
    tx: Prisma.TransactionClient,
    variantId: string,
    quantityChange: number,
) {
    const result = await tx.variant.updateMany({
        where: {
            ...activeVariantWhere(variantId),
            quantity:
                quantityChange < 0
                    ? { gte: -quantityChange }
                    : {
                        lte: POSTGRES_INTEGER_MAX - quantityChange,
                    },
        },
        data: {
            quantity: {
                increment: quantityChange,
            },
        },
    });

    if (result.count !== 1) {
        return null;
    }

    return tx.variant.findUniqueOrThrow({
        where: {
            id: variantId,
        },
        select: {
            id: true,
            quantity: true,
        },
    });
}

// Record stock movement

export async function createStockMovement(
    tx: Prisma.TransactionClient,
    variantId: string,
    userId: string,
    quantityChange: number,
) {
    return tx.stockMovement.create({
        data: {
            variantId,
            userId,
            quantityChange,
        },
        select: {
            id: true,
        },
    });
}

// Retrieve stock movement history

export async function getStockMovementHistory(
    productId?: string,
) {
    return getPrisma().stockMovement.findMany({
        where: productId
            ? {
                variant: {
                    productId,
                },
            }
            : {},
        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
        select: {
            id: true,
            quantityChange: true,
            createdAt: true,
            variant: {
                select: {
                    id: true,
                    sku: true,
                    size: true,
                    colour: true,
                    deletedAt: true,
                    product: {
                        select: {
                            name: true,
                            brand: true,
                            deletedAt: true,
                        },
                    },
                },
            },
            user: {
                select: {
                    email: true,
                },
            },
        },
    });
}

// Shared condition for low-stock variants

function getLowStockWhere(
    prisma: ReturnType<typeof getPrisma>,
): Prisma.VariantWhereInput {
    return {
        deletedAt: null,
        quantity: {
            lt: prisma.variant.fields.minimumQuantity,
        },
        product: {
            deletedAt: null,
            category: {
                deletedAt: null,
            },
        },
    };
}

// Retrieve all low-stock variants

export async function getLowStockVariants() {
    const prisma = getPrisma();

    return prisma.variant.findMany({
        where: getLowStockWhere(prisma),
        select: {
            id: true,
            sku: true,
            size: true,
            colour: true,
            quantity: true,
            minimumQuantity: true,
            shelfLocation: true,
            product: {
                select: {
                    name: true,
                    brand: true,
                    category: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
        orderBy: [
            { quantity: "asc" },
            { sku: "asc" },
        ],
    });
}

// Check whether any active low-stock variants exist

export async function hasLowStockAlerts() {
    const prisma = getPrisma();

    const variant = await prisma.variant.findFirst({
        where: getLowStockWhere(prisma),
        select: {
            id: true,
        },
    });

    return variant !== null;
}