"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BarcodeScanButton } from "@/components/club/barcode-scan-button";
import {
    SlidersHorizontal,
    Search,
    TriangleAlert,
    History,
    Menu,
    X,
    UserRound,
} from "lucide-react";
import Image from "next/image";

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

type InventoryNavigationProps = {
    staffEmail: string;
    hasLowStockAlerts: boolean;
};

/* Shared low-stock indicator */

function LowStockIndicator() {
    return (
        <span
            role="img"
            aria-label="Stock levels require attention"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white"
        >
            !
        </span>
    );
}

/* Shared branding */

type InventoryBrandProps = {
    compact?: boolean;
    onNavigate?: () => void;
};

function InventoryBrand({
                            compact = false,
                            onNavigate,
                        }: InventoryBrandProps) {
    return (
        <Link
            href="/dashboard"
            onClick={onNavigate}
            className={
                compact
                    ? "flex min-w-0 flex-1 items-center gap-2 text-white"
                    : "flex items-center gap-3 bg-brand-primary px-6 py-6 text-white"
            }
        >
            <div
                className={`relative shrink-0 ${
                    compact
                        ? "h-9 w-9"
                        : "h-12 w-12"
                }`}
            >
                <Image
                    src="/images/golfcenter-logo.png"
                    alt=""
                    fill
                    sizes="48px"
                    className="object-contain"
                />
            </div>

            <div className="min-w-0">
                <p
                    className={
                        compact
                            ? "text-base font-bold"
                            : "text-lg font-bold"
                    }
                >
                    Blåvandshuk
                </p>

                <p
                    className={
                        compact
                            ? "text-xs text-brand-secondary"
                            : "text-sm text-brand-secondary"
                    }
                >
                    Golfcenter Inventory
                </p>
            </div>
        </Link>
    );
}

/* Shared navigation links */

type NavigationLinksProps = {
    hasLowStockAlerts: boolean;
    onNavigate?: () => void;
};

function NavigationLinks({
                             hasLowStockAlerts,
                             onNavigate,
                         }: NavigationLinksProps) {
    const pathname = usePathname();
    const activeSection = getActiveSection(pathname);

    return (
        <nav
            aria-label="Inventory navigation"
            className="flex flex-col gap-2 p-3"
        >
            {navigationItems.map((item) => {
                const active = activeSection === item.section;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-12 items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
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
                                <span className="ml-auto">
                                    <LowStockIndicator />
                                </span>
                            )}
                    </Link>
                );
            })}
        </nav>
    );
}

/* Shared staff account */

function StaffAccount({
                          staffEmail,
                      }: {
    staffEmail: string;
}) {
    return (
        <div className="flex flex-col gap-3 rounded-xl border border-ui-border bg-background p-3">
            <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-secondary/20 text-brand-text">
                    <UserRound
                        size={21}
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <p
                        title={staffEmail}
                        className="truncate text-sm font-semibold"
                    >
                        {staffEmail}
                    </p>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Staff account
                    </p>
                </div>
            </div>

            <SignOutButton fullWidth />
        </div>
    );
}

/* Desktop sidebar */

export function InventorySidebar({
                                     staffEmail,
                                     hasLowStockAlerts,
                                 }: InventoryNavigationProps) {
    return (
        <aside className="hidden border-ui-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r xl:w-64">
            <InventoryBrand />

            <NavigationLinks
                hasLowStockAlerts={hasLowStockAlerts}
            />

            <div className="mt-auto border-t border-ui-border p-3">
                <StaffAccount staffEmail={staffEmail} />
            </div>
        </aside>
    );
}

/* Responsive topbar */

export function InventoryTopbar({
                                    staffEmail,
                                    hasLowStockAlerts,
                                }: InventoryNavigationProps) {
    const pathname = usePathname();
    const router = useRouter();

    const [menuOpen, setMenuOpen] = useState(false);

    const menuButtonRef = useRef<HTMLButtonElement>(null);

    function closeMenu() {
        setMenuOpen(false);
    }

    function handleBarcodeDetected(barcode: string) {
        closeMenu();

        router.push(
            `/products?q=${encodeURIComponent(barcode)}`,
        );
    }

    return (
        <header
            className="sticky top-0 z-10 border-b border-ui-border bg-surface"
            onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) {
                    closeMenu();
                    menuButtonRef.current?.focus();
                }
            }}
        >
            {/* Mobile and tablet branding */}
            <div className="flex items-center gap-3 bg-brand-primary px-4 py-3 text-white lg:hidden">
                <button
                    ref={menuButtonRef}
                    type="button"
                    aria-label={
                        menuOpen
                            ? "Close navigation"
                            : "Open navigation"
                    }
                    aria-expanded={menuOpen}
                    aria-controls="mobile-inventory-navigation"
                    onClick={() =>
                        setMenuOpen((current) => !current)
                    }
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
                >
                    {menuOpen ? (
                        <X size={24} aria-hidden="true" />
                    ) : (
                        <Menu size={24} aria-hidden="true" />
                    )}
                </button>

                <InventoryBrand
                    compact
                    onNavigate={closeMenu}
                />

                {hasLowStockAlerts && (
                    <Link
                        href="/products/low-stock"
                        onClick={closeMenu}
                        aria-label="View low-stock alerts"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-white/10"
                    >
                        <LowStockIndicator />
                    </Link>
                )}
            </div>

            {/* Collapsible mobile navigation */}
            <div
                id="mobile-inventory-navigation"
                hidden={!menuOpen}
                className="max-h-[60dvh] overflow-y-auto border-b border-ui-border bg-surface lg:hidden"
            >
                <NavigationLinks
                    hasLowStockAlerts={hasLowStockAlerts}
                    onNavigate={closeMenu}
                />

                <div className="border-t border-ui-border p-3">
                    <StaffAccount staffEmail={staffEmail} />
                </div>
            </div>

            {/* Page title and barcode scanning */}
            <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 sm:px-5">
                <p className="min-w-0 flex-1 break-words font-semibold text-brand-text sm:text-lg">
                    {getPageTitle(pathname)}
                </p>

                <BarcodeScanButton
                    label="Scan"
                    variant="primary"
                    onDetected={handleBarcodeDetected}
                />
            </div>
        </header>
    );
}