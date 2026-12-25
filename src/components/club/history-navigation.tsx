import Link from "next/link";

type HistoryNavigationProps = {
    active: "stock" | "archived";
};

export function HistoryNavigation({
                                      active,
                                  }: HistoryNavigationProps) {
    const tabs = [
        {
            id: "stock",
            label: "Stock movements",
            href: "/products/stock/history",
        },
        {
            id: "archived",
            label: "Archived products",
            href: "/products/archived",
        },
    ] as const;

    return (
        <nav
            aria-label="History navigation"
            className="flex flex-wrap gap-6 border-b border-ui-border"
        >
            {tabs.map((tab) => {
                const isActive = active === tab.id;

                return (
                    <Link
                        key={tab.id}
                        href={tab.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`-mb-px border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                            isActive
                                ? "border-brand-text text-brand-text"
                                : "border-transparent text-zinc-500 hover:text-brand-text"
                        }`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}