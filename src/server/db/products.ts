import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";

import {
  barcodeSchema,
  type BarcodeProduct,
  type InventoryRegistrationData,
} from "@/schemas/product-registration";

import type {
  VariantFieldsData,
} from "@/schemas/variant-registration";

// Driver adapters report the violated index instead of `meta.target`.
function uniqueConstraint(
    error: Prisma.PrismaClientKnownRequestError,
) {
  const meta = error.meta as
      | {
    target?: unknown;
    driverAdapterError?: {
      cause?: { constraint?: unknown };
    };
  }
      | undefined;

  return JSON.stringify([
    meta?.target,
    meta?.driverAdapterError?.cause?.constraint,
  ]);
}

export async function getInventoryVariants(
    searchTerm = "",
) {
  const term = searchTerm.trim();

  const searchFilter = {
    contains: term,
    mode: "insensitive" as const,
  };

  return getPrisma().variant.findMany({
    where: {
      deletedAt: null,

      product: {
        deletedAt: null,
        category: {
          deletedAt: null,
        },
      },

      ...(term
          ? {
            OR: [
              { sku: searchFilter },
              { barcode: searchFilter },
              {
                product: {
                  name: searchFilter,
                },
              },
              {
                product: {
                  brand: searchFilter,
                },
              },
            ],
          }
          : {}),
    },

    orderBy: [
      { product: { name: "asc" } },
      { sku: "asc" },
    ],

    select: {
      id: true,
      sku: true,
      barcode: true,
      size: true,
      colour: true,
      quantity: true,
      minimumQuantity: true,
      shelfLocation: true,

      product: {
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
        },
      },
    },
  });
}

export async function findProductByBarcode(
    input: string,
): Promise<BarcodeProduct | null> {
  const barcode = barcodeSchema.parse(input);

  const variant = await getPrisma().variant.findFirst({
    where: {
      barcode,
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
      productId: true,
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
  });

  if (!variant) {
    return null;
  }

  return {
    id: variant.id,
    productId: variant.productId,
    name: variant.product.name,
    brand: variant.product.brand,
    categoryName: variant.product.category.name,
    size: variant.size,
    colour: variant.colour,
    sku: variant.sku,
    barcode,
    quantity: variant.quantity,
    minimumQuantity: variant.minimumQuantity,
    shelfLocation: variant.shelfLocation,
  };
}

export async function createProductRecord(
    tx: Prisma.TransactionClient,
    data: InventoryRegistrationData,
) {
  return tx.product.create({
    data: {
      name: data.name,
      brand: data.brand,
      categoryId: data.categoryId,
    },

    select: {
      id: true,
      name: true,
    },
  });
}

export async function createInitialVariantRecord(
    tx: Prisma.TransactionClient,
    productId: string,
    data: VariantFieldsData,
) {
  return tx.variant.create({
    data: {
      productId,
      size: data.size,
      colour: data.colour,
      sku: data.sku,
      barcode: data.barcode,
      quantity: 0,
      minimumQuantity: data.minimumQuantity,
      shelfLocation: data.shelfLocation,
    },

    select: {
      id: true,
    },
  });
}

export async function recordOpeningStock(
    tx: Prisma.TransactionClient,
    variantId: string,
    userId: string,
    quantity: number,
) {
  await tx.variant.update({
    where: {
      id: variantId,
    },

    data: {
      quantity: {
        increment: quantity,
      },
    },
  });

  await tx.stockMovement.create({
    data: {
      variantId,
      userId,
      quantityChange: quantity,
    },
  });
}

export function getInventoryRegistrationConflict(
    error: unknown,
) {
  if (
      error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    if (error.code === "P2002") {
      const constraint = uniqueConstraint(error).toLowerCase();

      if (constraint.includes("barcode")) {
        return "BARCODE_EXISTS";
      }

      if (constraint.includes("sku")) {
        return "SKU_EXISTS";
      }
    }

    if (error.code === "P2034") {
      return "CONCURRENT_CHANGE";
    }
  }

  return null;
}

export async function findActiveProductById(
    tx: Prisma.TransactionClient,
    productId: string,
) {
  return tx.product.findFirst({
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
    },
  });
}

export async function getProductsForVariantRegistration() {
  return getPrisma().product.findMany({
    where: {
      deletedAt: null,

      category: {
        deletedAt: null,
      },
    },

    select: {
      id: true,
      name: true,
      brand: true,
    },

    orderBy: [
      { name: "asc" },
      { brand: "asc" },
    ],
  });
}