import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { getMembersForOwner } from "@/server/db/members";

export const metadata: Metadata = {
  title: "Members",
};

export default function MembersPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-zinc-500">
            Loading members...
          </p>
        }
      >
        <Members />
      </Suspense>
    </div>
  );
}

async function Members() {
  const { club, members } = await getMembersForOwner();

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard"
          className="self-start text-sm font-medium hover:underline"
        >
          Back to dashboard
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">Members</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Everyone assigned to {club.name}.
        </p>
      </div>
      <Card className="overflow-x-auto p-0">
        <table aria-label="Members" className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
              <th scope="col" className="px-6 py-3 font-medium">Email</th>
              <th scope="col" className="px-6 py-3 font-medium">Role</th>
              <th scope="col" className="px-6 py-3 font-medium">Status</th>
              <th scope="col" className="px-6 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                key={member.id}
                className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
              >
                <td className="px-6 py-3">{member.user.email}</td>
                <td className="px-6 py-3">{member.role}</td>
                <td className="px-6 py-3">{member.status}</td>
                <td className="px-6 py-3 text-zinc-500 dark:text-zinc-400">
                  {member.createdAt.toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
