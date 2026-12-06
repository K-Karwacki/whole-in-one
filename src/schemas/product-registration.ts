import { z } from "zod";

export const PRODUCT_NAME_MAX_LENGTH = 120;
export const PRODUCT_SKU_MAX_LENGTH = 64;
export const PRODUCT_BARCODE_MAX_LENGTH = 64;
export const PRODUCT_QUANTITY_MAX = 1_000_000;
export const PRODUCT_PRICE_MAX = 1_000_000;

// Scanners and people add spaces; anything else must be printable ASCII.
export const barcodeSchema = z
  .string()
  .transform((value) => value.replace(/\s+/g, ""))
  .pipe(
    z
      .string()
      .min(1, "Enter or scan a barcode.")
      .max(PRODUCT_BARCODE_MAX_LENGTH, "Use at most 64 characters.")
      .regex(/^[\x21-\x7E]+$/, "Use letters, digits, and symbols only."),
  );

function priceSchema(label: string) {
  return z
    .string()
    .trim()
    .transform((value) => value.replace(",", "."))
    .pipe(
      z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/, `Enter the ${label} as a number, e.g. 19.99.`)
        .transform(Number)
        .pipe(
          z
            .number()
            .max(PRODUCT_PRICE_MAX, `Enter a ${label} below 1,000,000.`),
        ),
    );
}

export const productRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a product name.")
    .max(PRODUCT_NAME_MAX_LENGTH, "Use at most 120 characters."),
  sku: z
    .string()
    .trim()
    .min(1, "Enter a SKU.")
    .max(PRODUCT_SKU_MAX_LENGTH, "Use at most 64 characters."),
  barcode: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.union([z.literal("").transform(() => null), barcodeSchema])),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number of 0 or more.")
    .transform(Number)
    .pipe(
      z
        .number()
        .max(PRODUCT_QUANTITY_MAX, "Enter a quantity below 1,000,000."),
    ),
  price: priceSchema("price"),
  retailPrice: priceSchema("retail price"),
});

export type ProductRegistrationInput = z.input<typeof productRegistrationSchema>;

export type ProductRegistrationResult =
  | { success: true; name: string }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<
        Record<keyof ProductRegistrationInput, string[]>
      >;
    };

export type BarcodeProduct = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  price: number;
  retailPrice: number;
};

export type BarcodeLookupResult =
  | { success: true; product: BarcodeProduct | null }
  | { success: false; message: string };
