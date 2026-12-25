import { describe, it } from "node:test";
import { deepEqual, equal } from "node:assert/strict";

import { stockAdjustmentSchema } from "../../src/schemas/stock-adjustment";
import { PRODUCT_QUANTITY_MAX } from "../../src/schemas/product-registration";

describe("Stock adjustment validation", () => {
    const variantId = "test-variant-id";

    it("accepts a positive stock adjustment", () => {
        const result = stockAdjustmentSchema.parse({
            variantId,
            quantityChange: "5",
        });

        deepEqual(result, {
            variantId,
            quantityChange: 5,
        });
    });

    it("accepts a negative stock adjustment", () => {
        const result = stockAdjustmentSchema.parse({
            variantId,
            quantityChange: "-3",
        });

        deepEqual(result, {
            variantId,
            quantityChange: -3,
        });
    });

    it("accepts the maximum permitted adjustment", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: String(PRODUCT_QUANTITY_MAX),
        });

        equal(result.success, true);
    });

    it("accepts the minimum permitted adjustment", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: String(-PRODUCT_QUANTITY_MAX),
        });

        equal(result.success, true);
    });

    it("rejects an adjustment of zero", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: "0",
        });

        equal(result.success, false);
    });

    it("rejects decimal quantities", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: "1.5",
        });

        equal(result.success, false);
    });

    it("rejects non-numeric quantities", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: "abc",
        });

        equal(result.success, false);
    });

    it("rejects an empty quantity", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: "",
        });

        equal(result.success, false);
    });

    it("rejects a missing variant ID", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId: "",
            quantityChange: "5",
        });

        equal(result.success, false);
    });

    it("rejects adjustments above the maximum", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: String(
                PRODUCT_QUANTITY_MAX + 1,
            ),
        });

        equal(result.success, false);
    });

    it("rejects adjustments below the minimum", () => {
        const result = stockAdjustmentSchema.safeParse({
            variantId,
            quantityChange: String(
                -PRODUCT_QUANTITY_MAX - 1,
            ),
        });

        equal(result.success, false);
    });
});