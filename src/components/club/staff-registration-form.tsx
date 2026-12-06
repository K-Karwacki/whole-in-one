"use client";

import { useState, type SubmitEvent } from "react";

import { registerStaff } from "@/app/(pages)/my-club/[clubId]/dashboard/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/schemas/password";
import type { StaffRegistrationResult } from "@/schemas/staff-registration";

export function StaffRegistrationForm({ clubId }: { clubId: string }) {
  const [result, setResult] = useState<StaffRegistrationResult | null>(null);
  const [pending, setPending] = useState(false);
  const fieldErrors = result && !result.success ? result.fieldErrors : undefined;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setResult(null);
    setPending(true);

    try {
      const registration = await registerStaff(clubId, formData);
      setResult(registration);
      if (registration.success) form.reset();
    } catch (error) {
      console.error("Staff registration request failed.", error);
      setResult({
        success: false,
        message: "Unable to register the staff member right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Register staff"
      aria-busy={pending}
      className="flex flex-col gap-5"
    >
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Create a new staff account for this club. Share the credentials securely
        with the staff member. Staff cannot access this owner dashboard.
      </p>
      <TextField
        label="Staff email"
        name="email"
        type="email"
        autoComplete="off"
        error={fieldErrors?.email?.[0]}
        disabled={pending}
        required
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Initial password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          error={fieldErrors?.password?.[0]}
          disabled={pending}
          required
        />
        <TextField
          label="Confirm password"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          error={fieldErrors?.confirmation?.[0]}
          disabled={pending}
          required
        />
      </div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Use 15-128 characters. Passwords are not trimmed.
      </p>
      {result ? (
        result.success ? (
          <p role="status" className="text-sm text-green-700 dark:text-green-400">
            Staff member registered. They can now sign in.
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.message}
          </p>
        )
      ) : null}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Registering..." : "Register staff"}
      </Button>
    </form>
  );
}
