import { z } from "zod";

import {
    inventoryRegistrationSchema,
} from "@/schemas/product-registration";

import {
    variantFieldsSchema,
} from "@/schemas/variant-registration";

// Product update
export const productUpdateSchema = inventoryRegistrationSchema
    .pick({
        name: true,
        brand: true,
        categoryId: true,
    })
    .extend({
        productId: z
            .string()
            .trim()
            .min(1, "Select a product."),
    });

export type ProductUpdateInput = z.input<
    typeof productUpdateSchema
>;

export type ProductUpdateData = z.output<
    typeof productUpdateSchema
>;

export type ProductUpdateResult =
    | {
    success: true;
    productId: string;
    name: string;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof ProductUpdateInput, string[]>
    >;
};

// Variant update
export const variantUpdateSchema = variantFieldsSchema
    .omit({
        initialQuantity: true,
    })
    .extend({
        variantId: z
            .string()
            .trim()
            .min(1, "Select a variant."),
    });

export type VariantUpdateInput = z.input<
    typeof variantUpdateSchema
>;

export type VariantUpdateData = z.output<
    typeof variantUpdateSchema
>;

export type VariantUpdateResult =
    | {
    success: true;
    variantId: string;
    sku: string;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof VariantUpdateInput, string[]>
    >;
};
export const productArchiveSchema = z.object({
    productId: z
        .string()
        .trim()
        .min(1, "Select a product."),
});

export type ProductArchiveInput = z.input<
    typeof productArchiveSchema
>;

export type ProductArchiveResult =
    | {
    success: true;
    productId: string;
    name: string;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof ProductArchiveInput, string[]>
    >;
};

// Product restoration

export const productRestoreSchema = productArchiveSchema;

export type ProductRestoreResult = ProductArchiveResult;