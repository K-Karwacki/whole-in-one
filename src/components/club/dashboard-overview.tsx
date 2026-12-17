
import { Card } from "@/components/ui/card";
import { List, ListItem } from "@/components/ui/list";

type DashboardOverviewProps = {
    items: {
        label: string;
        count: number;
        href?: string;
    }[];
};

export function DashboardOverview({
                                      items,
                                  }: DashboardOverviewProps) {
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                {items.map(({ label, count }) => (
                    <Card key={label} className="flex flex-col gap-1">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {label}
            </span>

                        <span className="text-3xl font-semibold">
              {count}
            </span>
                    </Card>
                ))}
            </div>

            {items.some(({ href }) => Boolean(href)) && (
                <nav aria-label="Dashboard">
                    <List>
                        {items.map(({ label, href }) =>
                            href ? (
                                <ListItem key={label} href={href}>
                                    {label}
                                </ListItem>
                            ) : null,
                        )}
                    </List>
                </nav>
            )}
        </>
    );
}
