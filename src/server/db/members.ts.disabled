import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/server/auth/passwords";
import { getPrisma } from "@/server/prisma";
import { requireOwner } from "@/server/auth/session";
import {
  staffAccountSchema,
  type StaffAccountInput,
} from "@/schemas/staff-registration";

export class StaffRegistrationError extends Error {
  constructor(
    readonly code: "EMAIL_EXISTS" | "CONCURRENT_CHANGE" | "FAILED",
  ) {
    super(code);
    this.name = "StaffRegistrationError";
  }
}

export async function getMembersForOwner() {
  const { club } = await requireOwner();
  const members = await getPrisma().membership.findMany({
    where: { clubId: club.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      status: true,
      createdAt: true,
      user: { select: { email: true } },
    },
  });

  return { club, members };
}

export async function registerStaffForClub(input: StaffAccountInput) {
  const { club } = await requireOwner();
  const { email, password } = staffAccountSchema.parse(input);

  try {
    const passwordHash = await hashPassword(password);

    return await getPrisma().$transaction(
      async (tx) => {
        const existingUser = await tx.user.findFirst({
          where: { email: { equals: email, mode: "insensitive" } },
          select: { id: true },
        });

        if (existingUser) {
          throw new StaffRegistrationError("EMAIL_EXISTS");
        }

        return tx.membership.create({
          data: {
            club: { connect: { id: club.id } },
            role: "STAFF",
            status: "ACTIVE",
            user: {
              create: { email, passwordHash, platformRole: "NONE" },
            },
          },
          select: { id: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof StaffRegistrationError) {
      throw error;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (
        error.code === "P2002" &&
        Array.isArray(error.meta?.target) &&
        error.meta.target.includes("email")
      ) {
        throw new StaffRegistrationError("EMAIL_EXISTS");
      }
      if (error.code === "P2034") {
        throw new StaffRegistrationError("CONCURRENT_CHANGE");
      }
    }

    console.error("Staff registration failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
      code:
        error instanceof Prisma.PrismaClientKnownRequestError
          ? error.code
          : undefined,
    });
    throw new StaffRegistrationError("FAILED");
  }
}
