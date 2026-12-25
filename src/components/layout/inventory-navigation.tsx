"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { BarcodeScanButton } from "@/components/club/barcode-scan-button";
import {
    SlidersHorizontal,
    Search,
    TriangleAlert,
    History,
} from "lucide-react";

const navigationItems = [
    {
        label: "Manage products",
        href: "/dashboard",
        section: "manage",
        icon: SlidersHorizontal,
    },
    {
        label: "Find product",
        href: "/products",
        section: "find",
        icon: Search,
    },
    {
        label: "Low-stock alerts",
        href: "/products/low-stock",
        section: "low-stock",
        icon: TriangleAlert,
    },
    {
        label: "History",
        href: "/products/stock/history",
        section: "history",
        icon: History,
    },
] as const;

function getActiveSection(pathname: string) {
    if (pathname.startsWith("/products/low-stock")) {
        return "low-stock";
    }

    if (
        pathname.startsWith("/products/stock/history") ||
        pathname === "/products/archived"
    ) {
        return "history";
    }

    if (
        pathname === "/" ||
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/categories") ||
        pathname === "/products/register" ||
        pathname.startsWith("/products/edit/") ||
        pathname.startsWith("/products/variants/")
    ) {
        return "manage";
    }

    return "find";
}

function getPageTitle(pathname: string) {
    if (pathname === "/dashboard") {
        return "Manage products";
    }

    if (pathname.startsWith("/categories")) {
        return "Categories";
    }

    if (pathname === "/products") {
        return "Find product";
    }

    if (pathname === "/products/register") {
        return "Add product";
    }

    if (pathname === "/products/variants/register") {
        return "Add variant";
    }

    if (pathname.startsWith("/products/edit/")) {
        return "Edit product";
    }

    if (pathname.startsWith("/products/variants/edit/")) {
        return "Edit variant";
    }

    if (pathname === "/products/stock/history") {
        return "Stock movement history";
    }

    if (pathname === "/products/archived") {
        return "Archived products";
    }

    if (pathname === "/products/stock") {
        return "Adjust stock";
    }

    if (pathname === "/products/low-stock") {
        return "Low-stock alerts";
    }

    if (pathname.startsWith("/products/")) {
        return "Product details";
    }

    return "Inventory";
}

type InventorySidebarProps = {
    staffEmail: string;
    hasLowStockAlerts: boolean;
};

export function InventorySidebar({
                                     staffEmail,
                                     hasLowStockAlerts,
                                 }: InventorySidebarProps) {
    const pathname = usePathname();

    const activeSection = getActiveSection(pathname);

    return (
        <aside className="flex w-full flex-col border-b border-ui-border bg-surface md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0 xl:w-64">
            <Link
                href="/dashboard"
                className="block bg-brand-primary px-6 py-6 text-white"
            >
                <p className="text-lg font-bold">
                    Blåvandshuk
                </p>

                <p className="text-sm text-brand-secondary">
                    Golfcenter Inventory
                </p>
            </Link>

            <nav
                aria-label="Inventory navigation"
                className="grid grid-cols-2 gap-2 p-3 md:flex md:flex-col"
            >
                {navigationItems.map((item) => {
                    const active = activeSection === item.section;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-12 items-center gap-2 rounded-lg px-2 py-3 text-sm transition-colors sm:px-3 md:px-4 ${
                                active
                                    ? "border border-brand-secondary bg-brand-secondary/25 font-semibold text-brand-text"
                                    : "border border-transparent font-medium hover:bg-brand-secondary/10"
                            }`}
                        >
                            <Icon
                                size={18}
                                strokeWidth={1.8}
                                aria-hidden="true"
                                className={`shrink-0 ${
                                    active
                                        ? "text-brand-text"
                                        : "text-zinc-500"
                                }`}
                            />

                            <span className="min-w-0 break-words">
                    {item.label}
                </span>

                            {item.section === "low-stock" &&
                                hasLowStockAlerts && (
                                    <span
                                        role="img"
                                        aria-label="Stock levels require attention"
                                        className="ml-auto inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white"
                                    >
                            !
                        </span>
                                )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto border-t border-ui-border p-3">
                <div className="rounded-lg bg-background p-3">
                    <p className="truncate text-sm font-semibold">
                        {staffEmail}
                    </p>

                    <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
                        Staff account
                    </p>

                    <SignOutButton />
                </div>
            </div>
        </aside>
    );
}

export function InventoryTopbar() {
    const pathname = usePathname();
    const router = useRouter();

    function handleBarcodeDetected(barcode: string) {
        router.push(
            `/products?q=${encodeURIComponent(barcode)}`,
        );
    }

    return (
        <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-3 border-b border-ui-border bg-surface px-5 py-3">
            <p className="font-semibold text-brand-text sm:text-lg">
                {getPageTitle(pathname)}
            </p>

            <BarcodeScanButton
                label="Scan"
                variant="primary"
                onDetected={handleBarcodeDetected}
            />
        </header>
    );
}