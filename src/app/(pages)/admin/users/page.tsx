import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminAccess } from "@/components/auth/admin-access";
import { Card } from "@/components/ui/card";
import { getPrisma } from "@/server/prisma";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersPage() {
  return (
    <AdminAccess>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            All registered accounts.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading users…</p>}>
          <UserList />
        </Suspense>
      </div>
    </AdminAccess>
  );
}

async function UserList() {
  await requireAdmin();

  const users = await getPrisma().user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      platformRole: true,
      createdAt: true,
    },
  });

  if (users.length === 0) {
    return <p className="text-sm text-zinc-500">No users yet.</p>;
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <th className="px-6 py-3 font-medium">Email</th>
            <th className="px-6 py-3 font-medium">Role</th>
            <th className="px-6 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
            >
              <td className="px-6 py-3">{user.email}</td>
              <td className="px-6 py-3">{user.platformRole}</td>
              <td className="px-6 py-3 text-zinc-500 dark:text-zinc-400">
                {user.createdAt.toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
