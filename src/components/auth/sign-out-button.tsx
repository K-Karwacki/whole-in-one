"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";
import { LogOut } from "lucide-react";

type SignOutButtonProps = {
  fullWidth?: boolean;
};

export function SignOutButton({
                                fullWidth = false,
                              }: SignOutButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    if (pending) return;

    setPending(true);
    setError(null);

    try {
      await signOut({ callbackUrl: "/" });
    } catch (error) {
      console.error("Sign-out request failed.", error);

      setError(
          "Unable to sign out. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
      <div
          className={`flex flex-col gap-1 ${
              fullWidth ? "w-full" : "items-end"
          }`}
      >
        <button
            type="button"
            disabled={pending}
            onClick={handleSignOut}
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-ui-border bg-surface px-3 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-secondary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text disabled:pointer-events-none disabled:opacity-50 ${
                fullWidth ? "w-full" : ""
            }`}
        >
          <LogOut
              size={16}
              className="shrink-0"
              aria-hidden="true"
          />

          {pending ? "Signing out..." : "Sign out"}
        </button>

        {error && (
            <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
        )}
      </div>
  );
}