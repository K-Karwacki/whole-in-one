import { describe, it } from "node:test";
import { deepEqual, equal } from "node:assert/strict";

import {
    CATEGORY_NAME_MAX_LENGTH,
    categorySchema,
    categoryUpdateSchema,
    categoryDeleteSchema,
    categoryRestoreSchema,
} from "../../src/schemas/category";

describe("Category validation", () => {
    const categoryId = "test-category-id";

    it("accepts a valid category name", () => {
        const result = categorySchema.parse({
            name: "Clothing",
        });

        deepEqual(result, {
            name: "Clothing",
        });
    });

    it("trims whitespace from the category name", () => {
        const result = categorySchema.parse({
            name: "  Golf clubs  ",
        });

        equal(result.name, "Golf clubs");
    });

    it("rejects an empty category name", () => {
        const result = categorySchema.safeParse({
            name: "",
        });

        equal(result.success, false);
    });

    it("rejects a whitespace-only category name", () => {
        const result = categorySchema.safeParse({
            name: "   ",
        });

        equal(result.success, false);
    });

    it("accepts the minimum category name length", () => {
        const result = categorySchema.safeParse({
            name: "A",
        });

        equal(result.success, true);
    });

    it("accepts the maximum category name length", () => {
        const result = categorySchema.safeParse({
            name: "A".repeat(CATEGORY_NAME_MAX_LENGTH),
        });

        equal(result.success, true);
    });

    it("rejects a category name above the maximum length", () => {
        const result = categorySchema.safeParse({
            name: "A".repeat(
                CATEGORY_NAME_MAX_LENGTH + 1,
            ),
        });

        equal(result.success, false);
    });

    it("accepts a valid category update", () => {
        const result = categoryUpdateSchema.parse({
            categoryId: ` ${categoryId} `,
            name: "  Golf accessories  ",
        });

        deepEqual(result, {
            categoryId,
            name: "Golf accessories",
        });
    });

    it("rejects a category update without an ID", () => {
        const result = categoryUpdateSchema.safeParse({
            categoryId: "",
            name: "Clothing",
        });

        equal(result.success, false);
    });

    it("rejects an invalid category name during update", () => {
        const result = categoryUpdateSchema.safeParse({
            categoryId,
            name: "   ",
        });

        equal(result.success, false);
    });

    it("accepts a valid category deletion input", () => {
        const result = categoryDeleteSchema.parse({
            categoryId: ` ${categoryId} `,
        });

        deepEqual(result, {
            categoryId,
        });
    });

    it("rejects a category deletion without an ID", () => {
        const result = categoryDeleteSchema.safeParse({
            categoryId: "",
        });

        equal(result.success, false);
    });

    it("accepts a valid category restoration input", () => {
        const result = categoryRestoreSchema.parse({
            categoryId: ` ${categoryId} `,
        });

        deepEqual(result, {
            categoryId,
        });
    });

    it("rejects a category restoration without an ID", () => {
        const result = categoryRestoreSchema.safeParse({
            categoryId: "   ",
        });

        equal(result.success, false);
    });
});