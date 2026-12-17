import "server-only";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { authOptions } from "@/server/auth/auth";
import { findAdmin, findMember } from "@/server/db/authorization";

// React cache deduplicates a render's reads; "use cache" would share user data.
export const getSession = cache(async () => {
  await connection();
  return getServerSession(authOptions);
});

export const requireAdmin = cache(async () => {
  const session = await getSession();

  if (!session) {
    redirect("/signin");
  }

  const user = await findAdmin(session.user.id);
  if (!user) {
    redirect("/forbidden");
  }
  
  return user;
});

export const getMemberAccess = cache(async () => {
  const session = await getSession();

  if (!session) return null;

  return findMember(session.user.id);
});

export const requireMember = cache(async () => {
  if (!(await getSession())) {
    redirect("/signin");
  }

  const member = await getMemberAccess();
  if (!member) {
    redirect("/forbidden");
  }

  return member;
});

export const requireOwner = cache(async () => {
  const member = await requireMember();

  if (member.role !== "OWNER") {
    redirect("/forbidden");
  }

  return member;
});
