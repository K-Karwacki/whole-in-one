import {
    describe,
    it,
    before,
    beforeEach,
    afterEach,
    after,
} from "node:test";

import {
    equal,
    deepEqual,
} from "node:assert/strict";

import { randomUUID } from "node:crypto";

import {
    createTestPrisma,
    assertTestDatabase,
} from "./test-db";

import {
    executeStockAdjustment,
} from "../../src/server/services/stock-adjustment-operation";

type Fixture = {
    staffId: string;
    categoryId: string;
    productId: string;
    variantId: string;
};

describe("Stock adjustment integration tests", () => {
    const prisma = createTestPrisma();

    let fixture: Fixture | null = null;

    /* Verify database safety before creating test records */

    before(async () => {
        await assertTestDatabase(prisma);
    });

    /* Create independent test data before every test */

    beforeEach(async () => {
        fixture = null;

        const uniqueId = randomUUID();

        fixture = await prisma.$transaction(async (tx) => {
            const staff = await tx.user.create({
                data: {
                    email: `${uniqueId}@example.invalid`,
                    passwordHash: "test-only-not-a-real-password-hash",
                },
            });

            const category = await tx.category.create({
                data: {
                    name: `Stock test ${uniqueId}`,
                },
            });

            const product = await tx.product.create({
                data: {
                    name: "Integration Test Product",
                    categoryId: category.id,
                },
            });

            const variant = await tx.variant.create({
                data: {
                    productId: product.id,
                    sku: `TEST-${uniqueId}`,
                    quantity: 10,
                    minimumQuantity: 2,
                    shelfLocation: "TEST-01",
                },
            });

            // Record the initial quantity to preserve stock integrity.
            await tx.stockMovement.create({
                data: {
                    variantId: variant.id,
                    userId: staff.id,
                    quantityChange: 10,
                },
            });

            return {
                staffId: staff.id,
                categoryId: category.id,
                productId: product.id,
                variantId: variant.id,
            };
        });
    });

    function getFixture(): Fixture {
        if (!fixture) {
            throw new Error("Test fixture is unavailable.");
        }

        return fixture;
    }

    /* Execute the actual stock adjustment operation */

    function adjust(
        quantityChange: string,
        staffId?: string,
        variantId?: string,
    ) {
        const current = getFixture();

        return executeStockAdjustment(
            {
                variantId: variantId ?? current.variantId,
                quantityChange,
            },
            staffId ?? current.staffId,
            () => prisma,
        );
    }

    /* Verify quantity and stock movement consistency */

    async function assertStock(
        expectedQuantity: number,
        expectedMovements: number[],
    ) {
        const current = getFixture();

        const [variant, movements] = await Promise.all([
            prisma.variant.findUniqueOrThrow({
                where: {
                    id: current.variantId,
                },
                select: {
                    quantity: true,
                },
            }),

            prisma.stockMovement.findMany({
                where: {
                    variantId: current.variantId,
                },
                select: {
                    quantityChange: true,
                    userId: true,
                },
            }),
        ]);

        equal(
            variant.quantity,
            expectedQuantity,
        );

        const actualChanges = movements
            .map((movement) => movement.quantityChange)
            .sort((a, b) => a - b);

        deepEqual(
            actualChanges,
            [...expectedMovements].sort((a, b) => a - b),
        );

        const movementTotal = movements.reduce(
            (total, movement) =>
                total + movement.quantityChange,
            0,
        );

        equal(
            movementTotal,
            expectedQuantity,
        );

        equal(
            movements.every(
                (movement) =>
                    movement.userId === current.staffId,
            ),
            true,
        );
    }

    /* Successful stock adjustments */

    it("increases stock and records the stock movement", async () => {
        const result = await adjust("5");

        equal(result.success, true);

        if (result.success) {
            equal(result.quantity, 15);
            equal(result.quantityChange, 5);
        }

        await assertStock(15, [10, 5]);
    });

    it("decreases stock and records the stock movement", async () => {
        const result = await adjust("-3");

        equal(result.success, true);

        if (result.success) {
            equal(result.quantity, 7);
            equal(result.quantityChange, -3);
        }

        await assertStock(7, [10, -3]);
    });

    it("allows stock to reach exactly zero", async () => {
        const result = await adjust("-10");

        equal(result.success, true);

        await assertStock(0, [10, -10]);
    });

    /* Business rule protection */

    it("rejects an adjustment that would create negative stock", async () => {
        const result = await adjust("-11");

        equal(result.success, false);

        if (!result.success) {
            equal(result.message, "Insufficient stock.");
        }

        await assertStock(10, [10]);
    });

    it("rejects an adjustment for a nonexistent variant", async () => {
        const result = await adjust(
            "5",
            undefined,
            randomUUID(),
        );

        equal(result.success, false);

        if (!result.success) {
            equal(
                result.message,
                "The selected variant is unavailable.",
            );
        }

        await assertStock(10, [10]);
    });

    it("rejects stock adjustment for an archived variant", async () => {
        const current = getFixture();

        await prisma.variant.update({
            where: {
                id: current.variantId,
            },
            data: {
                deletedAt: new Date(),
            },
        });

        const result = await adjust("5");

        equal(result.success, false);

        await assertStock(10, [10]);
    });

    it("rejects stock adjustment for an archived product", async () => {
        const current = getFixture();

        await prisma.product.update({
            where: {
                id: current.productId,
            },
            data: {
                deletedAt: new Date(),
            },
        });

        const result = await adjust("5");

        equal(result.success, false);

        await assertStock(10, [10]);
    });

    /* Transaction rollback */

    it("rolls back the quantity update when movement creation fails", async () => {
        // This ID does not correspond to an existing staff record.
        // The foreign key constraint should reject movement creation.
        const nonexistentStaffId = randomUUID();

        const result = await adjust(
            "5",
            nonexistentStaffId,
        );

        equal(result.success, false);

        // Both the original quantity and movement history
        // must remain unchanged after rollback.
        await assertStock(10, [10]);
    });

    /* Concurrent stock adjustments */

    it("prevents negative stock during concurrent adjustments", async () => {
        const results = await Promise.all([
            adjust("-6"),
            adjust("-6"),
        ]);

        const successfulAdjustments = results.filter(
            (result) => result.success,
        );

        const failedAdjustments = results.filter(
            (result) => !result.success,
        );

        equal(successfulAdjustments.length, 1);
        equal(failedAdjustments.length, 1);

        await assertStock(4, [10, -6]);
    });

    /* Remove only the records created by the current test */

    afterEach(async () => {
        if (!fixture) return;

        const current = fixture;

        await prisma.$transaction([
            prisma.stockMovement.deleteMany({
                where: {
                    variantId: current.variantId,
                },
            }),

            prisma.variant.deleteMany({
                where: {
                    id: current.variantId,
                },
            }),

            prisma.product.deleteMany({
                where: {
                    id: current.productId,
                },
            }),

            prisma.category.deleteMany({
                where: {
                    id: current.categoryId,
                },
            }),

            prisma.user.deleteMany({
                where: {
                    id: current.staffId,
                },
            }),
        ]);

        fixture = null;
    });

    /* Release the database connection */

    after(async () => {
        await prisma.$disconnect();
    });
});
