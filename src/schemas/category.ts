
import { z } from "zod";

export const CATEGORY_NAME_MAX_LENGTH = 100;

export const categorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a category name.")
        .max(
            CATEGORY_NAME_MAX_LENGTH,
            "Use at most 100 characters.",
        ),
});

export type CategoryInput = z.input<typeof categorySchema>;

export type CategoryResult =
    | {
    success: true;
    category: {
        id: string;
        name: string;
    };
}
    | {
    success: false;
    message: string;
    fieldErrors?: Partial<
        Record<keyof CategoryInput, string[]>
    >;
};
