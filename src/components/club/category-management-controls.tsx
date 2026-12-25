"use client";

import { useState, type ReactNode, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import {
    renameCategory,
    removeCategory,
} from "@/app/(pages)/categories/actions";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { CATEGORY_NAME_MAX_LENGTH } from "@/schemas/category";
import {
    managementActionClassName,
    ManagementActionContent,
} from "@/components/ui/management-action";

type CategoryManagementControlsProps = {
    category: {
        id: string;
        name: string;
    };
    children?: ReactNode;
};

type Feedback = {
    success: boolean;
    message: string;
    nameError?: string;
};

export function CategoryManagementControls({
                                               category,
                                               children,
                                           }: CategoryManagementControlsProps) {
    const router = useRouter();
    const compact = children !== undefined;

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
                message:
                    "Unable to update the category. Please try again.",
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
                message:
                    "Unable to delete the category. Please try again.",
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <div
            className="flex min-w-0 flex-col gap-3"
            aria-busy={pending}
        >
            {/* Category name and management controls */}
            {(compact || mode === "idle") && (
                <div
                    className={
                        compact
                            ? "flex min-w-0 items-center gap-1"
                            : "flex flex-wrap gap-2"
                    }
                >
                    {children}

                    {mode === "idle" && (
                        <div
                            className={
                                compact
                                    ? "flex shrink-0 items-center gap-0.5"
                                    : "flex flex-wrap gap-2"
                            }
                        >
                            {/* Edit category button */}
                            {compact ? (
                                <button
                                    type="button"
                                    onClick={startEditing}
                                    disabled={pending}
                                    aria-label={`Edit ${category.name}`}
                                    title={`Edit ${category.name}`}
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-brand-secondary/20 hover:text-brand-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-text disabled:opacity-50"
                                >
                                    <Pencil
                                        size={17}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={startEditing}
                                    disabled={pending}
                                    aria-label={`Edit ${category.name}`}
                                    className={managementActionClassName("edit")}
                                >
                                    <ManagementActionContent action="edit" />
                                </button>
                            )}

                            {/* Delete category button */}
                            <button
                                type="button"
                                onClick={startDeleting}
                                disabled={pending}
                                aria-label={`Delete ${category.name}`}
                                title={`Delete ${category.name}`}
                                className={
                                    compact
                                        ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
                                        : managementActionClassName("delete")
                                }
                            >
                                {compact ? (
                                    <Trash2
                                        size={17}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <ManagementActionContent action="delete" />
                                )}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Edit category form */}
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
                        <Button
                            type="submit"
                            disabled={pending}
                        >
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

            {/* Delete confirmation */}
            {mode === "delete" && (
                <div className="flex flex-col gap-3 rounded-md border border-red-200 p-3 dark:border-red-800">
                    <p className="text-sm">
                        Delete &quot;{category.name}&quot;?
                    </p>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Categories containing active products cannot
                        be deleted.
                    </p>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={pending}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {pending
                                ? "Deleting..."
                                : "Confirm delete"}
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

            {/* Feedback */}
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