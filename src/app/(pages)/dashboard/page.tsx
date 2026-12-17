
import type { Metadata } from "next";
import { Suspense } from "react";

import { StaffDashboard } from "@/components/club/staff-dashboard";

export const metadata: Metadata = {
    title: "Dashboard",
};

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
                <StaffDashboard />
            </Suspense>
        </div>
    );
}
