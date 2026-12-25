import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";

import type {
    ProductUpdateData,
    VariantUpdateData,
} from "@/schemas/inventory-update";

// Retrieve a product for editing.
export async function getProductForEditing(
    productId: string,
) {
    return getPrisma().product.findFirst({
        where: {
            id: productId,
            deletedAt: null,

            category: {
                deletedAt: null,
            },
        },

        select: {
            id: true,
            name: true,
            brand: true,
            categoryId: true,
            variants: {
                where: {
                    deletedAt: null,
                },
                orderBy: {
                    sku: "asc",
                },
                select: {
                    id: true,
                    sku: true,
                    barcode: true,
                    size: true,
                    colour: true,
                    quantity: true,
                    shelfLocation: true,
                },
            },
        },
    });
}

// Retrieve a variant for editing.
export async function getVariantForEditing(
    variantId: string,
) {
    return getPrisma().variant.findFirst({
        where: {
            id: variantId,
            deletedAt: null,

            product: {
                deletedAt: null,
                category: {
                    deletedAt: null,
                },
            },
        },

        select: {
            id: true,
            size: true,
            colour: true,
            sku: true,
            barcode: true,
            minimumQuantity: true,
            shelfLocation: true,

            product: {
                select: {
                    id: true,
                    name: true,
                    brand: true,
                },
            },
        },
    });
}

// Update product information.
export async function updateProductRecord(
    tx: Prisma.TransactionClient,
    data: ProductUpdateData,
) {
    const result = await tx.product.updateMany({
        where: {
            id: data.productId,
            deletedAt: null,

            category: {
                deletedAt: null,
            },
        },

        data: {
            name: data.name,
            brand: data.brand,
            categoryId: data.categoryId,
        },
    });

    if (result.count !== 1) {
        return null;
    }

    return tx.product.findUniqueOrThrow({
        where: {
            id: data.productId,
        },

        select: {
            id: true,
            name: true,
        },
    });
}

// Update variant information without modifying stock.
export async function updateVariantRecord(
    tx: Prisma.TransactionClient,
    data: VariantUpdateData,
) {
    const result = await tx.variant.updateMany({
        where: {
            id: data.variantId,
            deletedAt: null,

            product: {
                deletedAt: null,
                category: {
                    deletedAt: null,
                },
            },
        },

        data: {
            size: data.size,
            colour: data.colour,
            sku: data.sku,
            barcode: data.barcode,
            minimumQuantity: data.minimumQuantity,
            shelfLocation: data.shelfLocation,
        },
    });

    if (result.count !== 1) {
        return null;
    }

    return tx.variant.findUniqueOrThrow({
        where: {
            id: data.variantId,
        },

        select: {
            id: true,
            sku: true,
        },
    });
}

export async function archiveProductRecord(
    tx: Prisma.TransactionClient,
    productId: string,
) {
    const result = await tx.product.updateMany({
        where: {
            id: productId,
            deletedAt: null,

            category: {
                deletedAt: null,
            },

            variants: {
                none: {
                    deletedAt: null,
                    quantity: {
                        not: 0,
                    },
                },
            },
        },

        data: {
            deletedAt: new Date(),
        },
    });

    if (result.count !== 1) {
        return null;
    }

    return tx.product.findUniqueOrThrow({
        where: {
            id: productId,
        },

        select: {
            id: true,
            name: true,
        },
    });
}

export async function getProductDetails(
    productId: string,
) {
    return getPrisma().product.findFirst({
        where: {
            id: productId,
            deletedAt: null,

            category: {
                deletedAt: null,
            },
        },

        select: {
            id: true,
            name: true,
            brand: true,

            category: {
                select: {
                    id: true,
                    name: true,
                },
            },

            variants: {
                where: {
                    deletedAt: null,
                },

                orderBy: {
                    sku: "asc",
                },

                select: {
                    id: true,
                    sku: true,
                    barcode: true,
                    size: true,
                    colour: true,
                    quantity: true,
                    minimumQuantity: true,
                    shelfLocation: true,
                },
            },
        },
    });
}

export async function getArchivedProducts() {
    return getPrisma().product.findMany({
        where: {
            deletedAt: {
                not: null,
            },
        },
        orderBy: [
            { deletedAt: "desc" },
            { name: "asc" },
        ],
        select: {
            id: true,
            name: true,
            brand: true,
            deletedAt: true,
            category: {
                select: {
                    id: true,
                    name: true,
                    deletedAt: true,
                },
            },
            variants: {
                select: {
                    id: true,
                    sku: true,
                    barcode: true,
                    quantity: true,
                    deletedAt: true,
                },
                orderBy: {
                    sku: "asc",
                },
            },
        },
    });
}

export async function findArchivedProductForRestoration(
    tx: Prisma.TransactionClient,
    productId: string,
) {
    return tx.product.findFirst({
        where: {
            id: productId,
            deletedAt: {
                not: null,
            },
        },
        select: {
            id: true,
            name: true,
            category: {
                select: {
                    id: true,
                    name: true,
                    deletedAt: true,
                },
            },
        },
    });
}

export async function restoreProductRecord(
    tx: Prisma.TransactionClient,
    productId: string,
) {
    const result = await tx.product.updateMany({
        where: {
            id: productId,
            deletedAt: {
                not: null,
            },
            category: {
                deletedAt: null,
            },
        },
        data: {
            deletedAt: null,
        },
    });

    return result.count === 1;
}