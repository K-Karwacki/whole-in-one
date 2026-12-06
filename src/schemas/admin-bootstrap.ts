import { z } from "zod";

export const bootstrapEmailSchema = z.string().trim().toLowerCase().pipe(z.email());
export const bootstrapPasswordSchema = z.string().min(5).max(128);
export const bootstrapCredentialsSchema = z
  .object({
    email: bootstrapEmailSchema,
    password: bootstrapPasswordSchema,
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, {
    message: "Passwords do not match.",
    path: ["confirmation"],
  });
