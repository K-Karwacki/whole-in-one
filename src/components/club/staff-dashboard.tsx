
import { DashboardOverview } from "@/components/club/dashboard-overview";
import { getStaffDashboard } from "@/server/db/dashboard";
import { requireStaff } from "@/server/auth/session";

export async function StaffDashboard() {
    await requireStaff();

    const { productCount, variantCount } =
        await getStaffDashboard();

    return (
        <>
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Inventory dashboard
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Overview of your golf shop inventory.
                </p>
            </div>

            <DashboardOverview
                items={[
                    {
                        label: "Products",
                        count: productCount,
                        href: "/products",
                    },
                    {
                        label: "Product variants",
                        count: variantCount,
                    },
                ]}
            />
        </>
    );
}
