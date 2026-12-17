import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/prisma";
import { requireMember } from "@/server/auth/session";
import {
  barcodeSchema,
  productRegistrationSchema,
  type BarcodeProduct,
  type ProductRegistrationInput,
} from "@/schemas/product-registration";

export class ProductRegistrationError extends Error {
  constructor(readonly code: "SKU_EXISTS" | "BARCODE_EXISTS" | "FAILED") {
    super(code);
    this.name = "ProductRegistrationError";
  }
}

// Driver adapters report the violated index instead of `meta.target`.
function uniqueConstraint(error: Prisma.PrismaClientKnownRequestError) {
  const meta = error.meta as
    | {
        target?: unknown;
        driverAdapterError?: { cause?: { constraint?: unknown } };
      }
    | undefined;

  return JSON.stringify([
    meta?.target,
    meta?.driverAdapterError?.cause?.constraint,
  ]);
}

export async function getProductsForMember() {
  const { club } = await requireMember();
  const products = await getPrisma().product.findMany({
    where: { clubId: club.id },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      barcode: true,
      quantity: true,
      price: true,
      retailPrice: true,
    },
  });

  return { club, products };
}

export async function registerProductForClub(input: ProductRegistrationInput) {
  const { club } = await requireMember();
  const data = productRegistrationSchema.parse(input);

  try {
    return await getPrisma().product.create({
      data: { ...data, clubId: club.id },
      select: { id: true, name: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const constraint = uniqueConstraint(error);
      if (constraint.includes("barcode")) {
        throw new ProductRegistrationError("BARCODE_EXISTS");
      }
      if (constraint.includes("sku")) {
        throw new ProductRegistrationError("SKU_EXISTS");
      }
    }

    console.error("Product registration failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : undefined,
    });
    throw new ProductRegistrationError("FAILED");
  }
}

export async function findProductByBarcode(
  input: string,
): Promise<BarcodeProduct | null> {
  const { club } = await requireMember();
  const barcode = barcodeSchema.parse(input);

  const product = await getPrisma().product.findUnique({
    where: { clubId_barcode: { clubId: club.id, barcode } },
    select: {
      id: true,
      name: true,
      sku: true,
      barcode: true,
      quantity: true,
      price: true,
      retailPrice: true,
    },
  });

  return product ? { ...product, barcode } : null;
}
