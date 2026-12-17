import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminAccess } from "@/components/auth/admin-access";
import { ClubRegistrationForm } from "@/components/admin/club-registration-form";
import { Card } from "@/components/ui/card";
import { getClubsForAdmin } from "@/server/db/clubs";

export const metadata: Metadata = {
  title: "Clubs",
};

export default function ClubsPage() {
  return (
    <AdminAccess>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
        <div className="flex flex-col gap-2">
          <Link
            href="/admin/dashboard"
            className="self-start text-sm font-medium hover:underline"
          >
            Back to dashboard
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight">Clubs</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage registered clubs and create owner accounts.
          </p>
        </div>
        <Card className="flex flex-col gap-6">
          <h2 className="text-xl font-semibold tracking-tight">Register a club</h2>
          <ClubRegistrationForm />
        </Card>
        <section aria-labelledby="registered-clubs" className="flex flex-col gap-4">
          <h2
            id="registered-clubs"
            className="text-xl font-semibold tracking-tight"
          >
            Registered clubs
          </h2>
          <Suspense
            fallback={
              <p role="status" className="text-sm text-zinc-500">
                Loading clubs...
              </p>
            }
          >
            <ClubList />
          </Suspense>
        </section>
      </div>
    </AdminAccess>
  );
}

async function ClubList() {
  const clubs = await getClubsForAdmin();

  if (clubs.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No clubs yet. Register the first club above.
      </p>
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table aria-label="Registered clubs" className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <th scope="col" className="px-6 py-3 font-medium">Club</th>
            <th scope="col" className="px-6 py-3 font-medium">Owner email</th>
            <th scope="col" className="px-6 py-3 font-medium">Created</th>
          </tr>
        </thead>
        <tbody>
          {clubs.map((club) => (
            <tr
              key={club.id}
              className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
            >
              <td className="px-6 py-3 font-medium">{club.name}</td>
              <td className="px-6 py-3">
                {club.memberships.length > 0 ? (
                  <ul className="flex flex-col gap-1">
                    {club.memberships.map((membership) => (
                      <li key={membership.id}>{membership.user.email}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    No owner assigned
                  </span>
                )}
              </td>
              <td className="px-6 py-3 text-zinc-500 dark:text-zinc-400">
                {club.createdAt.toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
