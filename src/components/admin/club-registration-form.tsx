"use client";

import { useState, type SubmitEvent } from "react";

import { registerClub } from "@/app/(pages)/admin/clubs/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import {
  OWNER_PASSWORD_MAX_LENGTH,
  OWNER_PASSWORD_MIN_LENGTH,
  CLUB_NAME_MAX_LENGTH,
  type ClubRegistrationResult,
} from "@/schemas/club-registration";

export function ClubRegistrationForm() {
  const [result, setResult] = useState<ClubRegistrationResult | null>(null);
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
      const registration = await registerClub(formData);
      setResult(registration);
      if (registration.success) form.reset();
    } catch (error) {
      console.error("Club registration request failed.", error);
      setResult({
        success: false,
        message: "Unable to register the club right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Register a club"
      aria-busy={pending}
      className="flex flex-col gap-5"
    >
      <TextField
        label="Club name"
        name="name"
        autoComplete="organization"
        maxLength={CLUB_NAME_MAX_LENGTH}
        error={fieldErrors?.name?.[0]}
        disabled={pending}
        required
      />
      <fieldset disabled={pending} className="flex flex-col gap-5">
        <legend className="mb-2 text-base font-semibold">Owner account</legend>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          A new owner account will be created with access to this club, not the
          admin dashboard. Share these credentials securely with the owner.
        </p>
        <TextField
          label="Owner email"
          name="ownerEmail"
          type="email"
          autoComplete="off"
          error={fieldErrors?.ownerEmail?.[0]}
          required
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Initial password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={OWNER_PASSWORD_MIN_LENGTH}
            maxLength={OWNER_PASSWORD_MAX_LENGTH}
            error={fieldErrors?.password?.[0]}
            required
          />
          <TextField
            label="Confirm password"
            name="confirmation"
            type="password"
            autoComplete="new-password"
            minLength={OWNER_PASSWORD_MIN_LENGTH}
            maxLength={OWNER_PASSWORD_MAX_LENGTH}
            error={fieldErrors?.confirmation?.[0]}
            required
          />
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Use 15-128 characters. Passwords are not trimmed.
        </p>
      </fieldset>
      {result ? (
        result.success ? (
          <p role="status" className="text-sm text-green-700 dark:text-green-400">
            Club registered. The owner can now sign in.
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.message}
          </p>
        )
      ) : null}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Registering..." : "Register club"}
      </Button>
    </form>
  );
}
