import { z } from "zod";
import { PRODUCT_QUANTITY_MAX } from "@/schemas/product-registration";

export const stockAdjustmentSchema = z.object({
    variantId: z
        .string()
        .trim()
        .min(1, "Select a product variant."),

    quantityChange: z
        .string()
        .trim()
        .regex(
            /^-?\d+$/,
            "Enter a positive or negative whole number.",
        )
        .transform(Number)
        .pipe(
            z
                .number()
                .int()
                .min(
                    -PRODUCT_QUANTITY_MAX,
                    "The adjustment is too large.",
                )
                .max(
                    PRODUCT_QUANTITY_MAX,
                    "The adjustment is too large.",
                )
                .refine(
                    (value) => value !== 0,
                    "The adjustment cannot be zero.",
                ),
        ),
});

export type StockAdjustmentInput = z.input<
    typeof stockAdjustmentSchema
>;

export type StockAdjustmentData = z.output<
    typeof stockAdjustmentSchema
>;

export type StockAdjustmentResult =
    | {
    success: true;
    variantId: string;
    quantity: number;
    quantityChange: number;
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof StockAdjustmentInput, string[]>
    >;
};