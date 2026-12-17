
import { z } from "zod";

import {
    inventoryRegistrationSchema,
} from "@/schemas/product-registration";

export const variantFieldsSchema =
    inventoryRegistrationSchema.pick({
        size: true,
        colour: true,
        sku: true,
        barcode: true,
        initialQuantity: true,
        minimumQuantity: true,
        shelfLocation: true,
    });

export const variantRegistrationSchema =
    variantFieldsSchema.extend({
        productId: z
            .string()
            .trim()
            .min(1, "Select a product."),
    });

export type VariantFieldsData = z.output<
    typeof variantFieldsSchema
>;

export type VariantRegistrationInput = z.input<
    typeof variantRegistrationSchema
>;

export type VariantRegistrationData = z.output<
    typeof variantRegistrationSchema
>;

export type VariantRegistrationResult =
    | {
    success: true;
    variantId: string;
    sku: string;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof VariantRegistrationInput, string[]>
    >;
};
