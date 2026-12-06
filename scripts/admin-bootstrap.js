import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import argon2 from "argon2";
import prompts from "prompts";
import { z } from "zod";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import {
  bootstrapCredentialsSchema,
  bootstrapEmailSchema,
  bootstrapPasswordSchema,
} from "../src/schemas/admin-bootstrap";
import { envSchema } from "../src/schemas/env";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "../src/schemas/password";

class BootstrapError extends Error {
    constructor(message) {
        super(message);
        this.name = "BootstrapError";
    }
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new BootstrapError("Run this command in an interactive terminal.");
  }

  const env = envSchema.parse(process.env);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });

  try {
    const admin = await prisma.user.findFirst({
      where: { platformRole: { not: "NONE" } },
      select: { id: true },
    });

    if (admin) {
      throw new BootstrapError("An admin already exists. Bootstrap refused.");
    }

    const answers = await prompts(
      [
        {
          type: "text",
          name: "email",
          message: "Admin email",
          validate: (value) =>
            bootstrapEmailSchema.safeParse(value).success || "Enter a valid email.",
        },
        {
          type: "password",
          name: "password",
          message: `Password (${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} characters)`,
          validate: (value) =>
            bootstrapPasswordSchema.safeParse(value).success ||
            `Use between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
        },
        {
          type: "password",
          name: "confirmation",
          message: "Confirm password",
        },
      ],
      {
        onCancel: () => {
          throw new BootstrapError("Bootstrap cancelled. No account created.");
        },
      },
    );

    const credentials = bootstrapCredentialsSchema.parse(answers);
    const passwordHash = await argon2.hash(credentials.password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    const user = await prisma.$transaction(
      async (tx) => {
        // Recheck inside the transaction: another bootstrap may have just finished.
        const existingAdmin = await tx.user.findFirst({
          where: { platformRole: { not: "NONE" } },
          select: { id: true },
        });

        if (existingAdmin) {
          throw new BootstrapError("An admin already exists. Bootstrap refused.");
        }

        const existingUser = await tx.user.findFirst({
          where: {
            email: { equals: credentials.email, mode: "insensitive" },
          },
          select: { id: true },
        });

        if (existingUser) {
          throw new BootstrapError(
            "That email already belongs to a user. Bootstrap will not promote or overwrite it.",
          );
        }

        return tx.user.create({
          data: {
            email: credentials.email,
            passwordHash,
            platformRole: "ADMIN",
          },
          select: { id: true, createdAt: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    console.log(`Admin created: ${user.id} at ${user.createdAt.toISOString()}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  if (error instanceof BootstrapError) {
    console.error(error.message);
  } else if (error instanceof z.ZodError) {
    for (const issue of error.issues) {
      console.error(`${issue.path.join(".")}: ${issue.message}`);
    }
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    console.log(`Prisma error: ${error}`);
    switch (error.code) {
      case "P2002":
        console.error(
          "An account with that email already exists. Bootstrap refused.",
        );
        break;
      case "P2034":
        console.error(
          "A concurrent database change prevented bootstrap. Run it again to recheck.",
        );
        break;
      default:
        console.error(
          `Database error ${error.code}. Check connectivity and apply pending migrations.`,
        );
    }
  } else {
    const type = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `Bootstrap failed (${type}). Check database configuration, migrations, and installed dependencies.`,
    );
  }

  process.exitCode = 1;
});