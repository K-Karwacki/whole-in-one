import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

/**
 * Require an explicit connection to the isolated test database.
 * Never fall back to the application's DATABASE_URL.
 */
export function getTestDatabaseUrl(): string {
    const connectionString = process.env.TEST_DATABASE_URL;

    if (!connectionString) {
        throw new Error(
            "TEST_DATABASE_URL must be provided for integration testing.",
        );
    }

    const url = new URL(connectionString);

    const isTestDatabase =
        url.protocol === "postgresql:" &&
        url.hostname === "127.0.0.1" &&
        url.port === "5433" &&
        url.pathname === "/whole_in_one_test" &&
        url.username === "inventory_test" &&
        url.search === "?schema=public";

    if (!isTestDatabase) {
        throw new Error(
            "Integration tests are restricted to the isolated whole_in_one_test database on port 5433.",
        );
    }

    return connectionString;
}

/**
 * Create a Prisma client for integration testing.
 */
export function createTestPrisma(): PrismaClient {
    return new PrismaClient({
        adapter: new PrismaPg({
            connectionString: getTestDatabaseUrl(),
        }),
    });
}

/**
 * Verify the identity of the connected database before
 * performing any test operations that modify records.
 */
export async function assertTestDatabase(
    prisma: PrismaClient,
): Promise<void> {
    const [identity] = await prisma.$queryRaw<
        {
            database_name: string;
            database_user: string;
        }[]
    >`
        SELECT
            current_database() AS database_name,
            current_user AS database_user
    `;

    if (
        identity?.database_name !== "whole_in_one_test" ||
        identity?.database_user !== "inventory_test"
    ) {
        throw new Error(
            "Unsafe database connection. Integration testing stopped.",
        );
    }
}