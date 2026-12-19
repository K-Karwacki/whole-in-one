"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

import {
    renameCategory,
    removeCategory,
} from "@/app/(pages)/categories/actions";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { CATEGORY_NAME_MAX_LENGTH } from "@/schemas/category";

type CategoryManagementControlsProps = {
    category: {
        id: string;
        name: string;
    };
};

type Feedback = {
    success: boolean;
    message: string;
    nameError?: string;
};

export function CategoryManagementControls({
                                               category,
                                           }: CategoryManagementControlsProps) {
    const router = useRouter();

    const [mode, setMode] =
        useState<"idle" | "edit" | "delete">("idle");

    const [name, setName] = useState(category.name);
    const [pending, setPending] = useState(false);

    const [feedback, setFeedback] =
        useState<Feedback | null>(null);

    function startEditing() {
        setName(category.name);
        setFeedback(null);
        setMode("edit");
    }

    function startDeleting() {
        setFeedback(null);
        setMode("delete");
    }

    function cancel() {
        setMode("idle");
        setFeedback(null);
    }

    async function handleUpdate(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (pending) return;

        setPending(true);
        setFeedback(null);

        try {
            const result = await renameCategory({
                categoryId: category.id,
                name,
            });

            if (result.success) {
                setMode("idle");

                setFeedback({
                    success: true,
                    message: "Category updated successfully.",
                });

                router.refresh();
            } else {
                setFeedback({
                    success: false,
                    message: result.message,
                    nameError: result.fieldErrors?.name?.[0],
                });
            }
        } catch {
            setFeedback({
                success: false,
                message: "Unable to update the category. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    async function handleDelete() {
        if (pending) return;

        setPending(true);
        setFeedback(null);

        try {
            const result = await removeCategory({
                categoryId: category.id,
            });

            if (result.success) {
                setMode("idle");

                setFeedback({
                    success: true,
                    message: "Category deleted successfully.",
                });

                router.refresh();
            } else {
                setMode("idle");

                setFeedback({
                    success: false,
                    message: result.message,
                });
            }
        } catch {
            setFeedback({
                success: false,
                message: "Unable to delete the category. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="flex flex-col gap-3" aria-busy={pending}>
            {mode === "idle" && (
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        onClick={startEditing}
                        disabled={pending}
                    >
                        Edit
                    </Button>

                    <button
                        type="button"
                        onClick={startDeleting}
                        disabled={pending}
                        className="rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                        Delete
                    </button>
                </div>
            )}

            {mode === "edit" && (
                <form
                    onSubmit={handleUpdate}
                    className="flex flex-col gap-3"
                >
                    <TextField
                        label="Category name"
                        name="name"
                        value={name}
                        onChange={(event) =>
                            setName(event.currentTarget.value)
                        }
                        maxLength={CATEGORY_NAME_MAX_LENGTH}
                        error={feedback?.nameError}
                        disabled={pending}
                        required
                    />

                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" disabled={pending}>
                            {pending ? "Saving..." : "Save"}
                        </Button>

                        <button
                            type="button"
                            onClick={cancel}
                            disabled={pending}
                            className="rounded-md px-3 py-2 text-sm font-medium hover:underline"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {mode === "delete" && (
                <div className="flex flex-col gap-3 rounded-md border border-red-200 p-3 dark:border-red-800">
                    <p className="text-sm">
                        Delete &quot;{category.name}&quot;?
                    </p>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Categories containing active products cannot be deleted.
                    </p>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={pending}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {pending ? "Deleting..." : "Confirm delete"}
                        </button>

                        <button
                            type="button"
                            onClick={cancel}
                            disabled={pending}
                            className="rounded-md px-3 py-2 text-sm font-medium hover:underline"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {feedback && (
                <p
                    role={feedback.success ? "status" : "alert"}
                    className={`text-sm ${
                        feedback.success
                            ? "text-green-700 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                    }`}
                >
                    {feedback.message}
                </p>
            )}
        </div>
    );
}