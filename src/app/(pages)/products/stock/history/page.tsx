import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StockHistoryTable } from "@/components/club/stock-history-table";
import { HistoryNavigation } from "@/components/club/history-navigation";

import { requireStaff } from "@/server/auth/session";
import { getStockMovementHistory } from "@/server/db/stock";

export const metadata: Metadata = {
    title: "Stock movement history",
};

export default function StockHistoryPage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
            <div className="flex flex-col gap-2">
                <Link
                    href="/products"
                    className="self-start text-sm font-medium hover:underline"
                >
                    Back to products
                </Link>

                <h1 className="text-3xl font-semibold tracking-tight">
                    Stock movement history
                </h1>

                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    View previous stock adjustments and the staff responsible.
                </p>
            </div>

            <HistoryNavigation active="stock" />

            <Suspense
                fallback={
                    <p role="status" className="text-sm text-zinc-500">
                        Loading stock movements...
                    </p>
                }
            >
                <StockHistoryContent />
            </Suspense>
        </div>
    );
}

async function StockHistoryContent() {
    await requireStaff();

    const movements = await getStockMovementHistory();

    return <StockHistoryTable movements={movements} />;
}