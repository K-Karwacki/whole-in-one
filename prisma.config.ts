import "dotenv/config";
import { defineConfig } from "prisma/config";
import { prismaEnvSchema } from "./src/schemas/env";

// Client generation does not require a database connection.
const env = prismaEnvSchema.parse(process.env);

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env.DATABASE_URL,
  },
});
