import "server-only";

import type { ClubRole } from "@/generated/prisma/enums";
import { getPrisma } from "@/server/prisma";

const memberRoles = ["OWNER", "STAFF"] as const satisfies readonly ClubRole[];

export type MemberRole = (typeof memberRoles)[number];

function isMemberRole(role: ClubRole): role is MemberRole {
  return (memberRoles as readonly ClubRole[]).includes(role);
}

export async function findAdmin(userId: string) {
  const user = await getPrisma().user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, platformRole: true },
  });

  // A valid JWT can outlive a deleted account or a revoked admin role.
  return user?.platformRole === "ADMIN" ? user : null;
}

// A user belongs to at most one club.
export async function findMember(userId: string) {
  const user = await getPrisma().user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      membership: {
        select: {
          role: true,
          status: true,
          club: { select: { id: true, name: true } },
        },
      },
    },
  });
  const membership = user?.membership;

  if (
    !user ||
    !membership ||
    membership.status !== "ACTIVE" ||
    !isMemberRole(membership.role)
  ) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: membership.role,
    club: membership.club,
  };
}
