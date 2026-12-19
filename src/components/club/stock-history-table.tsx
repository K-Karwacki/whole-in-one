import { Card } from "@/components/ui/card";

type StockHistoryTableProps = {
    movements: {
        id: string;
        quantityChange: number;
        createdAt: Date;

        variant: {
            sku: string;
            size: string | null;
            colour: string | null;
            deletedAt: Date | null;

            product: {
                name: string;
                brand: string | null;
                deletedAt: Date | null;
            };
        };

        user: {
            email: string;
        };
    }[];

    showProduct?: boolean;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Copenhagen",
});

export function StockHistoryTable({
                                      movements,
                                      showProduct = true,
                                  }: StockHistoryTableProps) {
    if (movements.length === 0) {
        return (
            <Card>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No stock movements have been recorded yet.
                </p>
            </Card>
        );
    }

    const headings = [
        "Date and time (DK)",
        ...(showProduct ? ["Product"] : []),
        "SKU",
        "Size",
        "Colour",
        "Change",
        "Staff",
    ];

    return (
        <Card className="overflow-x-auto p-0">
            <table
                aria-label="Stock movement history"
                className="w-full text-left text-sm"
            >
                <thead>
                <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
                    {headings.map((heading) => (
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
                {movements.map((movement) => {
                    const archived =
                        movement.variant.deletedAt ||
                        movement.variant.product.deletedAt;

                    return (
                        <tr
                            key={movement.id}
                            className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
                        >
                            <td className="whitespace-nowrap px-6 py-3">
                                <time
                                    dateTime={movement.createdAt.toISOString()}
                                >
                                    {dateFormatter.format(movement.createdAt)}
                                </time>
                            </td>

                            {showProduct && (
                                <td className="px-6 py-3">
                                    <p className="font-medium">
                                        {movement.variant.product.name}
                                    </p>

                                    {movement.variant.product.brand && (
                                        <p className="text-xs text-zinc-500">
                                            {movement.variant.product.brand}
                                        </p>
                                    )}

                                    {archived && (
                                        <p className="text-xs text-zinc-500">
                                            Archived
                                        </p>
                                    )}
                                </td>
                            )}

                            <td className="whitespace-nowrap px-6 py-3">
                                {movement.variant.sku}

                                {!showProduct && archived && (
                                    <p className="text-xs text-zinc-500">
                                        Archived
                                    </p>
                                )}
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
                    );
                })}
                </tbody>
            </table>
        </Card>
    );
}