
import "server-only";

import { getPrisma } from "@/server/prisma";

export async function getStaffDashboard() {
  const prisma = getPrisma();

  const [productCount, variantCount] = await Promise.all([
    prisma.product.count({
      where: {
        deletedAt: null,
        category: {
          deletedAt: null,
        },
      },
    }),

    prisma.variant.count({
      where: {
        deletedAt: null,
        product: {
          deletedAt: null,
          category: {
            deletedAt: null,
          },
        },
      },
    }),
  ]);

  return {
    productCount,
    variantCount,
  };
}
export async function getCatalogOverview() {
  const prisma = getPrisma();

  const categories = await prisma.category.findMany({
    where: {
      deletedAt: null,
    },
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      products: {
        where: {
          deletedAt: null,
        },
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          brand: true,
          variants: {
            where: {
              deletedAt: null,
            },
            select: {
              quantity: true,
              shelfLocation: true,
            },
          },
        },
      },
    },
  });

  return {
    categoryCount: categories.length,

    productCount: categories.reduce(
        (total, category) => total + category.products.length,
        0,
    ),

    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      productCount: category.products.length,

      products: category.products.map((product) => ({
        id: product.id,
        name: product.name,
        brand: product.brand,

        variantCount: product.variants.length,

        totalStock: product.variants.reduce(
            (total, variant) => total + variant.quantity,
            0,
        ),

        shelfLocations: [
          ...new Set(
              product.variants.map(
                  (variant) => variant.shelfLocation,
              ),
          ),
        ],
      })),
    })),
  };
}