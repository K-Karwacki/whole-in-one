import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

import {
    InventorySidebar,
    InventoryTopbar,
} from "@/components/layout/inventory-navigation";

import { getStaffAccess } from "@/server/auth/session";
import { hasLowStockAlerts } from "@/server/db/stock";

import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: {
        default: "Whole in One",
        template: "%s · Whole in One",
    },
    description: "Inventory management for Blåvandshuk Golfcenter.",
};

export default function RootLayout({
                                       children,
                                   }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="min-h-full">
        <Suspense
            fallback={
                <div className="flex min-h-dvh items-center justify-center">
                    <p
                        role="status"
                        className="text-sm text-zinc-500"
                    >
                        Loading workspace...
                    </p>
                </div>
            }
        >
            <SiteShell>{children}</SiteShell>
        </Suspense>
        </body>
        </html>
    );
}

async function SiteShell({
                             children,
                         }: {
    children: ReactNode;
}) {
    const staff = await getStaffAccess();

    if (!staff) {
        return (
            <div className="flex min-h-dvh flex-col">
                <SiteHeader />

                <main className="flex flex-1 flex-col">
                    {children}
                </main>

                <SiteFooter />
            </div>
        );
    }

    const hasAlerts = await hasLowStockAlerts();

    return (
        <div className="flex min-h-dvh flex-col lg:flex-row">
            <InventorySidebar
                staffEmail={staff.email}
                hasLowStockAlerts={hasAlerts}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <InventoryTopbar
                    staffEmail={staff.email}
                    hasLowStockAlerts={hasAlerts}
                />

                <main className="flex min-w-0 flex-1 flex-col">
                    {children}
                </main>
            </div>
        </div>
    );
}