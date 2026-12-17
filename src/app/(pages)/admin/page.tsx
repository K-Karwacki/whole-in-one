import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminAccess } from "@/components/auth/admin-access";
import { Card } from "@/components/ui/card";
import { getPrisma } from "@/server/prisma";
import { requireAdmin } from "@/server/auth/session";
import { getClubCountForAdmin } from "@/server/db/clubs";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <AdminAccess>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Overview of your platform.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading stats…</p>}>
          <Stats />
        </Suspense>
        <nav aria-label="Dashboard" className="flex flex-wrap gap-6">
          <Link
            href="/admin/dashboard/users"
            className="text-sm font-medium hover:underline"
          >
            Manage users →
          </Link>
          <Link
            href="/admin/dashboard/clubs"
            className="text-sm font-medium hover:underline"
          >
            Manage clubs →
          </Link>
        </nav>
      </div>
    </AdminAccess>
  );
}

async function Stats() {
  await requireAdmin();

  const prisma = getPrisma();
  const [users, clubs] = await Promise.all([
    prisma.user.count(),
    getClubCountForAdmin(),
  ]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="flex flex-col gap-1">
        <span className="text-sm text-zinc-500 dark:text-zinc-400">Users</span>
        <span className="text-3xl font-semibold">{users}</span>
      </Card>
      <Card className="flex flex-col gap-1">
        <span className="text-sm text-zinc-500 dark:text-zinc-400">Clubs</span>
        <span className="text-3xl font-semibold">{clubs}</span>
      </Card>
    </div>
  );
}
