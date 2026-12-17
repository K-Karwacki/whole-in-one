
import "server-only";

import { getPrisma } from "@/server/prisma";

export async function findStaff(userId: string) {
  return getPrisma().user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
    },
  });
}
