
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
