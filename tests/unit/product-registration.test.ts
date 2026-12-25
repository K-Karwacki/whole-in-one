import { describe, it } from "node:test";
import { deepEqual, equal } from "node:assert/strict";

import {
    barcodeSchema,
    inventoryRegistrationSchema,
    PRODUCT_NAME_MAX_LENGTH,
    PRODUCT_SKU_MAX_LENGTH,
    PRODUCT_BARCODE_MAX_LENGTH,
    PRODUCT_BRAND_MAX_LENGTH,
    VARIANT_SIZE_MAX_LENGTH,
    VARIANT_COLOUR_MAX_LENGTH,
    SHELF_LOCATION_MAX_LENGTH,
    PRODUCT_QUANTITY_MAX,
    type InventoryRegistrationInput,
} from "../../src/schemas/product-registration";

describe("Inventory product registration validation", () => {
    const validInput: InventoryRegistrationInput = {
        name: "Golf Polo Shirt",
        brand: "Adidas",
        categoryId: "test-category-id",
        size: "M",
        colour: "White",
        sku: "POLO-M-W",
        barcode: "0570123456789",
        initialQuantity: "10",
        minimumQuantity: "2",
        shelfLocation: "A-03",
    };

    /* Valid product registration */

    it("accepts a valid product registration", () => {
        const result =
            inventoryRegistrationSchema.parse(validInput);

        deepEqual(result, {
            ...validInput,
            initialQuantity: 10,
            minimumQuantity: 2,
        });
    });

    it("trims whitespace from product fields", () => {
        const result = inventoryRegistrationSchema.parse({
            ...validInput,
            name: "  Golf Polo Shirt  ",
            brand: "  Adidas  ",
            categoryId: "  test-category-id  ",
            sku: "  POLO-M-W  ",
            size: "  M  ",
            colour: "  White  ",
            shelfLocation: "  A-03  ",
        });

        equal(result.name, "Golf Polo Shirt");
        equal(result.brand, "Adidas");
        equal(result.categoryId, "test-category-id");
        equal(result.sku, "POLO-M-W");
        equal(result.size, "M");
        equal(result.colour, "White");
        equal(result.shelfLocation, "A-03");
    });

    it("converts empty optional fields to null", () => {
        const result = inventoryRegistrationSchema.parse({
            ...validInput,
            brand: "   ",
            size: "",
            colour: "",
            barcode: "",
        });

        equal(result.brand, null);
        equal(result.size, null);
        equal(result.colour, null);
        equal(result.barcode, null);
    });

    /* Barcode validation */

    it("removes barcode whitespace and preserves leading zeros", () => {
        const result = barcodeSchema.parse(
            " 0570 123456789 ",
        );

        equal(result, "0570123456789");
    });

    it("accepts printable alphanumeric barcode characters", () => {
        const result = barcodeSchema.parse("ABC-123_!");

        equal(result, "ABC-123_!");
    });

    it("accepts the maximum barcode length", () => {
        const result = inventoryRegistrationSchema.safeParse({
            ...validInput,
            barcode: "1".repeat(PRODUCT_BARCODE_MAX_LENGTH),
        });

        equal(result.success, true);
    });

    it("rejects a barcode above the maximum length", () => {
        const result = inventoryRegistrationSchema.safeParse({
            ...validInput,
            barcode: "1".repeat(
                PRODUCT_BARCODE_MAX_LENGTH + 1,
            ),
        });

        equal(result.success, false);
    });

    it("rejects non-ASCII barcode characters", () => {
        const result = barcodeSchema.safeParse("ABCé123");

        equal(result.success, false);
    });

    it("rejects an empty barcode lookup", () => {
        const result = barcodeSchema.safeParse("   ");

        equal(result.success, false);
    });

    /* Required fields */

    const requiredFields = [
        "name",
        "sku",
        "categoryId",
        "shelfLocation",
    ] as const;

    for (const field of requiredFields) {
        it(`rejects an empty ${field}`, () => {
            const result =
                inventoryRegistrationSchema.safeParse({
                    ...validInput,
                    [field]: "   ",
                });

            equal(result.success, false);
        });
    }

    /* Text field length boundaries */

    const textFields = [
        ["name", PRODUCT_NAME_MAX_LENGTH],
        ["sku", PRODUCT_SKU_MAX_LENGTH],
        ["brand", PRODUCT_BRAND_MAX_LENGTH],
        ["size", VARIANT_SIZE_MAX_LENGTH],
        ["colour", VARIANT_COLOUR_MAX_LENGTH],
        ["shelfLocation", SHELF_LOCATION_MAX_LENGTH],
    ] as const;

    for (const [field, maxLength] of textFields) {
        it(`accepts the maximum length for ${field}`, () => {
            const result =
                inventoryRegistrationSchema.safeParse({
                    ...validInput,
                    [field]: "A".repeat(maxLength),
                });

            equal(result.success, true);
        });

        it(`rejects ${field} above the maximum length`, () => {
            const result =
                inventoryRegistrationSchema.safeParse({
                    ...validInput,
                    [field]: "A".repeat(maxLength + 1),
                });

            equal(result.success, false);
        });
    }

    /* Stock quantity boundaries */

    const quantityFields = [
        "initialQuantity",
        "minimumQuantity",
    ] as const;

    const invalidQuantities = [
        "-1",
        "1.5",
        "",
        "abc",
        String(PRODUCT_QUANTITY_MAX + 1),
    ];

    for (const field of quantityFields) {
        it(`accepts zero for ${field}`, () => {
            const result = inventoryRegistrationSchema.parse({
                ...validInput,
                [field]: "0",
            });

            equal(result[field], 0);
        });

        it(`accepts the maximum value for ${field}`, () => {
            const result = inventoryRegistrationSchema.parse({
                ...validInput,
                [field]: String(PRODUCT_QUANTITY_MAX),
            });

            equal(result[field], PRODUCT_QUANTITY_MAX);
        });

        for (const value of invalidQuantities) {
            it(`rejects invalid ${field}: ${JSON.stringify(value)}`, () => {
                const result =
                    inventoryRegistrationSchema.safeParse({
                        ...validInput,
                        [field]: value,
                    });

                equal(result.success, false);
            });
        }
    }
});