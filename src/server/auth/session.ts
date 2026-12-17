
import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { authOptions } from "@/server/auth/auth";
import { findStaff } from "@/server/db/authorization";

// Retrieve the current authentication session.
export const getSession = cache(async () => {
  await connection();

  return getServerSession(authOptions);
});

// Check whether the authenticated user exists.
export const getStaffAccess = cache(async () => {
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  return findStaff(session.user.id);
});

// Require an authenticated staff account.
export const requireStaff = cache(async () => {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const staff = await getStaffAccess();

  if (!staff) {
    redirect("/forbidden");
  }

  return staff;
});
