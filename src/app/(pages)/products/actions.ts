
"use server";

import { revalidatePath } from "next/cache";

import { findProductByBarcode } from "@/server/db/products";
import { registerInventoryProduct } from "@/server/services/product-service";
import { requireStaff } from "@/server/auth/session";

import {
  embedProductPhoto,
  ProductFinderError,
} from "@/lib/product-finder";

import type { ProductFinderResult } from "@/schemas/product-finder";

import {
  barcodeSchema,
  type BarcodeLookupResult,
  type InventoryRegistrationInput,
  type InventoryRegistrationResult,
} from "@/schemas/product-registration";

import { registerInventoryVariant } from "@/server/services/variant-service";
import type { VariantRegistrationResult } from "@/schemas/variant-registration";

import { adjustInventoryStock } from "@/server/services/stock-service";
import type { StockAdjustmentResult } from "@/schemas/stock-adjustment";
import {
  updateInventoryProduct,
  updateInventoryVariant,
} from "@/server/services/inventory-management-service";

import type {
  ProductUpdateResult,
  VariantUpdateResult,
} from "@/schemas/inventory-update";

import {
  archiveInventoryProduct,
  restoreInventoryProduct,
} from "@/server/services/inventory-management-service";

import type {
  ProductArchiveResult,
  ProductRestoreResult,
} from "@/schemas/inventory-update";

export async function findProduct(
    formData: FormData,
): Promise<ProductFinderResult> {
  await requireStaff();

  const photo = formData.get("photo");

  if (!(photo instanceof File)) {
    return {
      success: false,
      message: "Take a photo of the product and try again.",
    };
  }

  try {
    const { model, dimension } =
        await embedProductPhoto(photo);

    return {
      success: true,
      model,
      dimension,
    };
  } catch (error) {
    if (!(error instanceof ProductFinderError)) {
      throw error;
    }

    if (error.code === "NOT_CONFIGURED") {
      return {
        success: false,
        message:
            "Product lookup isn't set up yet. Contact technical support.",
      };
    }

    if (error.code === "INVALID_PHOTO") {
      return {
        success: false,
        message: "Take a photo of the product and try again.",
      };
    }

    return {
      success: false,
      message:
          "Unable to process the photo right now. Please try again.",
    };
  }
}

export async function registerProduct(
    formData: FormData,
): Promise<InventoryRegistrationResult> {
  await requireStaff();

  const field = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  const input: InventoryRegistrationInput = {
    name: field("name"),
    brand: field("brand"),
    categoryId: field("categoryId"),
    size: field("size"),
    colour: field("colour"),
    sku: field("sku"),
    barcode: field("barcode"),
    initialQuantity: field("initialQuantity"),
    minimumQuantity: field("minimumQuantity"),
    shelfLocation: field("shelfLocation"),
  };

  const result = await registerInventoryProduct(input);

  if (result.success) {
    revalidateInventoryManagementViews();
  }

  return result;
}

export async function lookupProductByBarcode(
    barcode: string,
): Promise<BarcodeLookupResult> {
  await requireStaff();

  const parsed = barcodeSchema.safeParse(
      typeof barcode === "string" ? barcode : "",
  );

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0].message,
    };
  }

  return {
    success: true,
    product: await findProductByBarcode(parsed.data),
  };
}

export async function registerVariant(
    input: unknown,
): Promise<VariantRegistrationResult> {
  const result = await registerInventoryVariant(input);

  if (result.success) {
    revalidateInventoryManagementViews();
  }

  return result;
}

export async function adjustStock(
    input: unknown,
): Promise<StockAdjustmentResult> {
  const result = await adjustInventoryStock(input);

  if (result.success) {
    revalidateInventoryManagementViews();
  }

  return result;
}

function revalidateInventoryManagementViews() {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  revalidatePath("/products/archived");
  revalidatePath("/products/variants/register");
  revalidatePath("/products/stock");
  revalidatePath("/products/stock/history");
  revalidatePath("/products/low-stock");
  revalidatePath("/products/[productId]", "page");
  revalidatePath("/products/edit/[productId]", "page");
}

export async function saveProductChanges(
    input: unknown,
): Promise<ProductUpdateResult> {
  const result = await updateInventoryProduct(input);

  if (result.success) {
    revalidateInventoryManagementViews();

    revalidatePath(
        `/products/edit/${result.productId}`,
    );
  }

  return result;
}

export async function saveVariantChanges(
    input: unknown,
): Promise<VariantUpdateResult> {
  const result = await updateInventoryVariant(input);

  if (result.success) {
    revalidateInventoryManagementViews();

    revalidatePath(
        `/products/variants/edit/${result.variantId}`,
    );
  }

  return result;
}

export async function archiveProduct(
    input: unknown,
): Promise<ProductArchiveResult> {
  const result = await archiveInventoryProduct(input);

  if (result.success) {
    revalidateInventoryManagementViews();

    revalidatePath(
        `/products/edit/${result.productId}`,
    );

    revalidatePath(
        "/products/variants/edit/[variantId]",
        "page",
    );

    revalidatePath("/categories");
  }

  return result;
}

export async function restoreArchivedProduct(
    input: unknown,
): Promise<ProductRestoreResult> {
  const result = await restoreInventoryProduct(input);

  if (result.success) {
    revalidateInventoryManagementViews();

    revalidatePath(
        `/products/edit/${result.productId}`,
    );

    revalidatePath(
        "/products/variants/edit/[variantId]",
        "page",
    );

    revalidatePath("/categories");
  }

  return result;
}