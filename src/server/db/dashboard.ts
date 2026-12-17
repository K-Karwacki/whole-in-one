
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
