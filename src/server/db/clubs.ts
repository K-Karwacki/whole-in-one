import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/server/auth/passwords";
import { getPrisma } from "@/server/prisma";
import { requireAdmin } from "@/server/auth/session";
import {
  clubWithOwnerSchema,
  type ClubWithOwnerInput,
} from "@/schemas/club-registration";

export class ClubRegistrationError extends Error {
  constructor(
    readonly code: "OWNER_EMAIL_EXISTS" | "CONCURRENT_CHANGE" | "FAILED",
  ) {
    super(code);
    this.name = "ClubRegistrationError";
  }
}

export async function getClubsForAdmin() {
  await requireAdmin();

  return getPrisma().club.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      createdAt: true,
      memberships: {
        where: { role: "OWNER" },
        select: { id: true, user: { select: { email: true } } },
      },
    },
  });
}

export async function getClubCountForAdmin() {
  await requireAdmin();

  return getPrisma().club.count();
}

export async function registerClubWithOwner(input: ClubWithOwnerInput) {
  await requireAdmin();

  const { name, ownerEmail, password } = clubWithOwnerSchema.parse(input);

  try {
    const passwordHash = await hashPassword(password);

    return await getPrisma().$transaction(
      async (tx) => {
        const existingUser = await tx.user.findFirst({
          where: { email: { equals: ownerEmail, mode: "insensitive" } },
          select: { id: true },
        });

        if (existingUser) {
          throw new ClubRegistrationError("OWNER_EMAIL_EXISTS");
        }

        return tx.club.create({
          data: {
            name,
            memberships: {
              create: {
                role: "OWNER",
                status: "ACTIVE",
                user: {
                  create: {
                    email: ownerEmail,
                    passwordHash,
                    platformRole: "NONE",
                  },
                },
              },
            },
          },
          select: { id: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof ClubRegistrationError) {
      throw error;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (
        error.code === "P2002" &&
        Array.isArray(error.meta?.target) &&
        error.meta.target.includes("email")
      ) {
        throw new ClubRegistrationError("OWNER_EMAIL_EXISTS");
      }

      if (error.code === "P2034") {
        throw new ClubRegistrationError("CONCURRENT_CHANGE");
      }
    }

    console.error("Club registration failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : undefined,
    });
    throw new ClubRegistrationError("FAILED");
  }
}
