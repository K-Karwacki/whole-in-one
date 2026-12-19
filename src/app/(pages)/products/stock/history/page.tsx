import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { requireStaff } from "@/server/auth/session";
import { getStockMovementHistory } from "@/server/db/stock";

export const metadata: Metadata = {
    title: "Stock movement history",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Copenhagen",
});

export default function StockHistoryPage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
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

    if (movements.length === 0) {
        return (
            <Card>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No stock movements have been recorded yet.
                </p>
            </Card>
        );
    }

    return (
        <Card className="overflow-x-auto p-0">
            <table
                aria-label="Stock movement history"
                className="w-full text-left text-sm"
            >
                <thead>
                <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
                    {[
                        "Date and time (DK)",
                        "Product",
                        "SKU",
                        "Size",
                        "Colour",
                        "Change",
                        "Staff",
                    ].map((heading) => (
                        <th
                            key={heading}
                            scope="col"
                            className="whitespace-nowrap px-6 py-3 font-medium"
                        >
                            {heading}
                        </th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {movements.map((movement) => (
                    <tr
                        key={movement.id}
                        className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
                    >
                        <td className="whitespace-nowrap px-6 py-3">
                            <time dateTime={movement.createdAt.toISOString()}>
                                {dateFormatter.format(movement.createdAt)}
                            </time>
                        </td>

                        <td className="px-6 py-3">
                            <p className="font-medium">
                                {movement.variant.product.name}
                            </p>

                            {movement.variant.product.brand && (
                                <p className="text-xs text-zinc-500">
                                    {movement.variant.product.brand}
                                </p>
                            )}

                            {(movement.variant.deletedAt ||
                                movement.variant.product.deletedAt) && (
                                <p className="text-xs text-zinc-500">
                                    Archived
                                </p>
                            )}
                        </td>

                        <td className="whitespace-nowrap px-6 py-3">
                            {movement.variant.sku}
                        </td>

                        <td className="px-6 py-3">
                            {movement.variant.size ?? "-"}
                        </td>

                        <td className="px-6 py-3">
                            {movement.variant.colour ?? "-"}
                        </td>

                        <td
                            className={`px-6 py-3 font-semibold ${
                                movement.quantityChange > 0
                                    ? "text-green-700 dark:text-green-400"
                                    : "text-red-600 dark:text-red-400"
                            }`}
                        >
                            {movement.quantityChange > 0 ? "+" : ""}
                            {movement.quantityChange}
                        </td>

                        <td className="px-6 py-3">
                            {movement.user.email}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </Card>
    );
}