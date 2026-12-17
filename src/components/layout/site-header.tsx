
import Link from "next/link";
import { Suspense } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonClassName } from "@/components/ui/button";
import { getStaffAccess } from "@/server/auth/session";

export function SiteHeader() {
  return (
      <header className="sticky top-0 z-10 border-b border-black/[.08] bg-background/80 backdrop-blur dark:border-white/[.145]">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Link
              href="/"
              className="text-base font-semibold tracking-tight"
          >
            Whole in One
          </Link>

          <nav
              aria-label="Account"
              className="flex items-center gap-3 text-sm"
          >
            <Suspense
                fallback={
                  <span role="status" className="text-zinc-500">
                Checking session...
              </span>
                }
            >
              <SessionNavigation />
            </Suspense>
          </nav>
        </div>
      </header>
  );
}

async function SessionNavigation() {
  const staff = await getStaffAccess();

  if (!staff) {
    return (
        <Link
            href="/signin"
            className={buttonClassName("secondary", "h-9 px-4")}
        >
          Sign in
        </Link>
    );
  }

  return (
      <>
        <Link
            href="/dashboard"
            className="font-medium hover:underline"
        >
          Dashboard
        </Link>

        <Link
            href="/products"
            className="font-medium hover:underline"
        >
          Products
        </Link>

        <span className="hidden text-zinc-500 sm:inline">
        {staff.email}
      </span>

        <SignOutButton />
      </>
  );
}
