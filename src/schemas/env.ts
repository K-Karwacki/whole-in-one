import { z } from "zod";

export const envSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    hostname: /.+/,
    error: "Must be a valid PostgreSQL URL (postgresql:// or postgres://).",
  }),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export const prismaEnvSchema = envSchema.partial({ DATABASE_URL: true });

// Optional: without it the product finder reports itself as unavailable.
export const aiEnvSchema = z.object({
  AI_BASE_URL: z.url({ protocol: /^https?$/, hostname: /.+/ }),
});
