import { DashboardOverview } from "@/components/club/dashboard-overview";
import { getStaffDashboard } from "@/server/db/dashboard";

export async function StaffDashboard() {
  const { club, productCount } = await getStaffDashboard();

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Staff dashboard</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Products of {club.name}.
        </p>
      </div>
      <DashboardOverview
        items={[{ label: "Products", count: productCount, href: "/products" }]}
      />
    </>
  );
}
