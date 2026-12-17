import { DashboardOverview } from "@/components/club/dashboard-overview";
import { getOwnerDashboard } from "@/server/db/dashboard";

export async function OwnerDashboard() {
  const { club, memberCount, productCount } = await getOwnerDashboard();

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Owner dashboard</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Members and products of {club.name}.
        </p>
      </div>
      <DashboardOverview
        items={[
          { label: "Members", count: memberCount, href: "/members" },
          { label: "Products", count: productCount, href: "/products" },
        ]}
      />
    </>
  );
}
