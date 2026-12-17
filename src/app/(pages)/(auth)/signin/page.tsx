
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SignInForm } from "@/components/auth/sign-in-form";
import { Card } from "@/components/ui/card";
import { getSignInRedirect } from "@/lib/auth-redirect";
import { getStaffAccess } from "@/server/auth/session";

export const metadata: Metadata = {
    title: "Sign in",
};

export default function SignInPage({
                                       searchParams,
                                   }: PageProps<"/signin">) {
    return (
        <Suspense
            fallback={
                <p role="status" className="text-sm text-zinc-500">
                    Checking your session...
                </p>
            }
        >
            <SignInContent searchParams={searchParams} />
        </Suspense>
    );
}

async function SignInContent({
                                 searchParams,
                             }: Pick<PageProps<"/signin">, "searchParams">) {
    const [staff, { callbackUrl, error }] = await Promise.all([
        getStaffAccess(),
        searchParams,
    ]);

    if (staff) {
        redirect(getSignInRedirect(callbackUrl));
    }

    return (
        <Card className="max-w-md">
            <div className="mb-8 flex flex-col gap-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Welcome back
                </h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Sign in to manage your inventory.
                </p>
            </div>

            <SignInForm
                initialError={typeof error === "string" ? error : undefined}
            />
        </Card>
    );
}
