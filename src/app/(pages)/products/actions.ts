"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  findProductByBarcode,
  ProductRegistrationError,
  registerProductForClub,
} from "@/server/db/products";
import { embedProductPhoto, ProductFinderError } from "@/lib/product-finder";
import { requireMember } from "@/server/auth/session";
import type { ProductFinderResult } from "@/schemas/product-finder";
import {
  barcodeSchema,
  productRegistrationSchema,
  type BarcodeLookupResult,
  type ProductRegistrationResult,
} from "@/schemas/product-registration";

export async function findProduct(
  formData: FormData,
): Promise<ProductFinderResult> {
  await requireMember();

  const photo = formData.get("photo");
  if (!(photo instanceof File)) {
    return { success: false, message: "Take a photo of the product and try again." };
  }

  try {
    const { model, dimension } = await embedProductPhoto(photo);
    return { success: true, model, dimension };
  } catch (error) {
    if (!(error instanceof ProductFinderError)) {
      throw error;
    }

    if (error.code === "NOT_CONFIGURED") {
      return {
        success: false,
        message:
          "Product lookup isn't set up yet. Ask an administrator to configure the embedding service.",
      };
    }

    if (error.code === "INVALID_PHOTO") {
      return { success: false, message: "Take a photo of the product and try again." };
    }

    return {
      success: false,
      message: "Unable to process the photo right now. Please try again.",
    };
  }
}

export async function registerProduct(
  formData: FormData,
): Promise<ProductRegistrationResult> {
  await requireMember();

  const field = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const input = {
    name: field("name"),
    sku: field("sku"),
    barcode: field("barcode"),
    quantity: field("quantity"),
    price: field("price"),
    retailPrice: field("retailPrice"),
  };

  const parsed = productRegistrationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const product = await registerProductForClub(input);
    revalidatePath("/products");
    revalidatePath("/dashboard");
    return { success: true, name: product.name };
  } catch (error) {
    if (!(error instanceof ProductRegistrationError)) {
      throw error;
    }

    if (error.code === "SKU_EXISTS") {
      return {
        success: false,
        message: "Check the highlighted fields and try again.",
        fieldErrors: { sku: ["Another product in your club uses this SKU."] },
      };
    }

    if (error.code === "BARCODE_EXISTS") {
      return {
        success: false,
        message: "Check the highlighted fields and try again.",
        fieldErrors: {
          barcode: ["Another product in your club uses this barcode."],
        },
      };
    }

    return {
      success: false,
      message: "Unable to register the product right now. Please try again.",
    };
  }
}

export async function lookupProductByBarcode(
  barcode: string,
): Promise<BarcodeLookupResult> {
  await requireMember();

  const parsed = barcodeSchema.safeParse(typeof barcode === "string" ? barcode : "");
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  return { success: true, product: await findProductByBarcode(parsed.data) };
}
