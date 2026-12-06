import { z } from "zod";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "./password";

import { PlatformRole } from "@/generated/prisma/enums";

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
});

export const sessionClaimsSchema = z.object({
  sub: z.string().min(1),
  email: z.email(),
  platformRole: z.enum(PlatformRole),
});
