
import Link from "next/link";

import { buttonClassName } from "@/components/ui/button";

export default function Home() {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 py-24 text-center dark:bg-zinc-950">
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                Golf Shop Inventory System
            </h1>

            <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                Manage products, track stock quantities, and monitor
                inventory movements from a single dashboard.
            </p>

            <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
                <Link
                    href="/signin"
                    className={buttonClassName("primary")}
                >
                    Sign in
                </Link>

                <Link
                    href="/dashboard"
                    className={buttonClassName("secondary")}
                >
                    Go to dashboard
                </Link>
            </div>
        </div>
    );
}
