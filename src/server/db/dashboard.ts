import "server-only";

import { getPrisma } from "@/server/prisma";
import { requireMember, requireOwner } from "@/server/auth/session";

export async function getOwnerDashboard() {
  const { club } = await requireOwner();
  const prisma = getPrisma();
  const [memberCount, productCount] = await Promise.all([
    prisma.membership.count({ where: { clubId: club.id } }),
    prisma.product.count({ where: { clubId: club.id } }),
  ]);

  return { club, memberCount, productCount };
}

// Staff cannot see members, so their dashboard never reads the member count.
export async function getStaffDashboard() {
  const { club } = await requireMember();
  const productCount = await getPrisma().product.count({
    where: { clubId: club.id },
  });

  return { club, productCount };
}
