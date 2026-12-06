import "server-only";

import { aiEnvSchema, envSchema } from "@/schemas/env";

export function getEnv() {
  return envSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
  });
}

export function getAiEnv() {
  const result = aiEnvSchema.safeParse({
    // Compose passes unset variables as empty strings.
    AI_BASE_URL: process.env.AI_BASE_URL || undefined,
  });

  return result.success ? result.data : null;
}
