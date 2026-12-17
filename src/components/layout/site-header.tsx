import Link from "next/link";
import { Suspense } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonClassName } from "@/components/ui/button";
import { getMemberAccess, getSession } from "@/server/auth/session";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-black/[.08] bg-background/80 backdrop-blur dark:border-white/[.145]">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" className="text-base font-semibold tracking-tight">
          Whole in One
        </Link>
        <nav aria-label="Account" className="flex items-center gap-3 text-sm">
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
  const session = await getSession();

  if (!session) {
    return (
      <Link
        href="/signin"
        className={buttonClassName("secondary", "h-9 px-4")}
      >
        Sign in
      </Link>
    );
  }

  const member = await getMemberAccess();

  return (
    <>
      {session.user.platformRole === "ADMIN" ? (
        <Link href="/admin" className="font-medium hover:underline">
          Dashboard
        </Link>
      ) : null}
      {member ? (
        <Link href="/dashboard" className="font-medium hover:underline">
          My club
        </Link>
      ) : null}
      <span className="hidden text-zinc-500 sm:inline">{session.user.email}</span>
      <SignOutButton />
    </>
  );
}
