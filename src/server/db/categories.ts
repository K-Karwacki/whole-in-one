import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";

export async function getActiveCategories() {
    return getPrisma().category.findMany({
        where: {
            deletedAt: null,
        },

        orderBy: {
            name: "asc",
        },

        select: {
            id: true,
            name: true,
        },
    });
}

export async function findActiveCategoryById(
    tx: Prisma.TransactionClient,
    categoryId: string,
) {
    return tx.category.findFirst({
        where: {
            id: categoryId,
            deletedAt: null,
        },

        select: {
            id: true,
            name: true,
        },
    });
}

export async function createCategoryRecord(name: string) {
    try {
        return await getPrisma().category.create({
            data: {
                name,
            },

            select: {
                id: true,
                name: true,
            },
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return null;
        }

        throw error;
    }
}

// Update an active category.
export async function updateCategoryRecord(
    tx: Prisma.TransactionClient,
    categoryId: string,
    name: string,
) {
    const result = await tx.category.updateMany({
        where: {
            id: categoryId,
            deletedAt: null,
        },

        data: {
            name,
        },
    });

    if (result.count !== 1) {
        return null;
    }

    return tx.category.findUniqueOrThrow({
        where: {
            id: categoryId,
        },

        select: {
            id: true,
            name: true,
        },
    });
}

// Soft-delete a category only when it has no active products.
export async function archiveCategoryRecord(
    tx: Prisma.TransactionClient,
    categoryId: string,
) {
    const result = await tx.category.updateMany({
        where: {
            id: categoryId,
            deletedAt: null,

            products: {
                none: {
                    deletedAt: null,
                },
            },
        },

        data: {
            deletedAt: new Date(),
        },
    });

    return result.count === 1;
}

export async function getArchivedCategories() {
    return getPrisma().category.findMany({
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
            deletedAt: true,
        },
    });
}

export async function restoreCategoryRecord(
    tx: Prisma.TransactionClient,
    categoryId: string,
) {
    const result = await tx.category.updateMany({
        where: {
            id: categoryId,
            deletedAt: {
                not: null,
            },
        },
        data: {
            deletedAt: null,
        },
    });

    return result.count === 1;
}

export async function findCategoryByNameIncludingArchived(
    name: string,
) {
    return getPrisma().category.findUnique({
        where: {
            name,
        },
        select: {
            id: true,
            name: true,
            deletedAt: true,
        },
    });
}