"use client";

import { signIn } from "next-auth/react";
import { useState, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

function errorMessage(code?: string | null) {
  return code === "CredentialsSignin"
    ? "Invalid email or password."
    : "Unable to sign in right now. Please try again.";
}

export function SignInForm({ initialError }: { initialError?: string }) {
  const [error, setError] = useState<string | null>(
    initialError ? errorMessage(initialError) : null,
  );
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    setError(null);
    setPending(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: formData.get("email"),
        password: formData.get("password"),
      });

      if (!result?.ok || result.error) {
        setError(errorMessage(result?.error));
        return;
      }

      // Re-read the cookie on the server and discard the previous user's router cache.
      window.location.reload();
    } catch (error) {
      console.error("Sign-in request failed.", error);
      setError(errorMessage());
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={pending}
      className="flex flex-col gap-5"
    >
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        disabled={pending}
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        disabled={pending}
        required
      />
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
