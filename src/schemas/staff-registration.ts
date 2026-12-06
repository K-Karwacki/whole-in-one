import { z } from "zod";

import { registrationPasswordSchema } from "@/schemas/password";

export const staffAccountSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid staff email.")),
  password: registrationPasswordSchema,
});

export type StaffAccountInput = z.input<typeof staffAccountSchema>;

export const staffRegistrationSchema = staffAccountSchema
  .extend({ confirmation: z.string() })
  .refine((value) => value.password === value.confirmation, {
    message: "Passwords do not match.",
    path: ["confirmation"],
  });

export type StaffRegistrationResult =
  | { success: true }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<
        Record<keyof z.infer<typeof staffRegistrationSchema>, string[]>
      >;
    };
