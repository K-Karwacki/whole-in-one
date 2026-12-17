
"use client";

import { useState, type SubmitEvent } from "react";

import { registerCategory } from "@/app/(pages)/categories/actions";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import {
    CATEGORY_NAME_MAX_LENGTH,
    type CategoryResult,
} from "@/schemas/category";

export function CategoryRegistrationForm() {
    const [result, setResult] =
        useState<CategoryResult | null>(null);

    const [pending, setPending] = useState(false);

    const fieldErrors =
        result && !result.success
            ? result.fieldErrors
            : undefined;

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (pending) return;

        const form = event.currentTarget;
        const formData = new FormData(form);

        setResult(null);
        setPending(true);

        try {
            const registration =
                await registerCategory(formData);

            setResult(registration);

            if (registration.success) {
                form.reset();
            }
        } catch (error) {
            console.error(
                "Category registration request failed.",
                error,
            );

            setResult({
                success: false,
                message:
                    "Unable to create the category right now. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Create a category"
            aria-busy={pending}
            className="flex flex-col gap-5"
        >
            <TextField
                label="Category name"
                name="name"
                autoComplete="off"
                maxLength={CATEGORY_NAME_MAX_LENGTH}
                error={fieldErrors?.name?.[0]}
                disabled={pending}
                required
            />

            {result ? (
                result.success ? (
                    <p
                        role="status"
                        className="text-sm text-green-700 dark:text-green-400"
                    >
                        {result.category.name} was created.
                    </p>
                ) : (
                    <p
                        role="alert"
                        className="text-sm text-red-600 dark:text-red-400"
                    >
                        {result.message}
                    </p>
                )
            ) : null}

            <Button
                type="submit"
                disabled={pending}
                className="self-start"
            >
                {pending ? "Creating..." : "Create category"}
            </Button>
        </form>
    );
}
