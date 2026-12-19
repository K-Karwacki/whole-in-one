import type { Metadata } from "next";
import { Suspense } from "react";

import { StaffDashboard } from "@/components/club/staff-dashboard";

export const metadata: Metadata = {
    title: "Manage products",
};

export default function DashboardPage({
                                          searchParams,
                                      }: PageProps<"/dashboard">) {
    return (
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading catalog...
                    </p>
                }
            >
                <StaffDashboard searchParams={searchParams} />
            </Suspense>
        </div>
    );
}