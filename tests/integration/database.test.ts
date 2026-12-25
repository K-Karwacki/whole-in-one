import { describe, it, after } from "node:test";
import { deepEqual } from "node:assert/strict";

import {
    createTestPrisma,
    assertTestDatabase,
} from "./test-db";

describe("Integration test database", () => {
    const prisma = createTestPrisma();

    after(async () => {
        await prisma.$disconnect();
    });

    it("connects to the isolated test database", async () => {
        await assertTestDatabase(prisma);
    });

    it("contains all required database tables", async () => {
        await assertTestDatabase(prisma);

        const tables = await prisma.$queryRaw<
            { table_name: string }[]
        >`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
        `;

        const actualTableNames = tables
            .map((table) => table.table_name)
            .sort();

        const expectedTableNames = [
            "Category",
            "Product",
            "StockMovement",
            "User",
            "Variant",
            "_prisma_migrations",
        ].sort();

        deepEqual(
            actualTableNames,
            expectedTableNames,
        );
    });
});