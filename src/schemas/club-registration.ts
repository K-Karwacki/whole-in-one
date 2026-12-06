import { z } from "zod";

import { registrationPasswordSchema } from "@/schemas/password";

export {
  PASSWORD_MIN_LENGTH as OWNER_PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH as OWNER_PASSWORD_MAX_LENGTH,
} from "@/schemas/password";

export const CLUB_NAME_MAX_LENGTH = 120;

export const clubWithOwnerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter a club name.")
      .max(CLUB_NAME_MAX_LENGTH, "Use at most 120 characters."),
    ownerEmail: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Enter a valid owner email.")),
    password: registrationPasswordSchema,
  });

export type ClubWithOwnerInput = z.input<typeof clubWithOwnerSchema>;

export const clubRegistrationSchema = clubWithOwnerSchema
  .extend({ confirmation: z.string() })
  .refine((value) => value.password === value.confirmation, {
    message: "Passwords do not match.",
    path: ["confirmation"],
  });

export type ClubRegistrationResult =
  | { success: true }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<
        Record<keyof z.infer<typeof clubRegistrationSchema>, string[]>
      >;
    };
