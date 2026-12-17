import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import { OwnerDashboard } from "@/components/club/owner-dashboard";
import { StaffDashboard } from "@/components/club/staff-dashboard";
import type { MemberRole } from "@/server/db/authorization";
import { requireMember } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Dashboard",
};

const dashboards = {
  OWNER: OwnerDashboard,
  STAFF: StaffDashboard,
} satisfies Record<MemberRole, () => Promise<ReactNode>>;

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-zinc-500">
            Loading dashboard...
          </p>
        }
      >
        <RoleDashboard />
      </Suspense>
    </div>
  );
}

async function RoleDashboard() {
  const { role } = await requireMember();
  const Dashboard = dashboards[role];

  return <Dashboard />;
}
