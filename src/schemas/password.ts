import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 5;
export const PASSWORD_MAX_LENGTH = 128;

export const registrationPasswordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, "Use at least 5 characters.")
  .max(PASSWORD_MAX_LENGTH, "Use at most 128 characters.");
