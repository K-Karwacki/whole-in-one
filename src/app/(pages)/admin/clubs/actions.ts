"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/server/auth/session";
import { registerClubWithOwner, ClubRegistrationError } from "@/server/db/clubs";
import {
  clubRegistrationSchema,
  type ClubRegistrationResult,
} from "@/schemas/club-registration";

export async function registerClub(
  formData: FormData,
): Promise<ClubRegistrationResult> {
  await requireAdmin();

  const result = clubRegistrationSchema.safeParse({
    name: formData.get("name"),
    ownerEmail: formData.get("ownerEmail"),
    password: formData.get("password"),
    confirmation: formData.get("confirmation"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Check the highlighted fields.",
      fieldErrors: z.flattenError(result.error).fieldErrors,
    };
  }

  try {
    await registerClubWithOwner(result.data);
  } catch (error) {
    if (!(error instanceof ClubRegistrationError)) {
      throw error;
    }

    if (error.code === "OWNER_EMAIL_EXISTS") {
      return {
        success: false,
        message: "An account with that owner email already exists.",
        fieldErrors: { ownerEmail: ["Use a new email address for the owner."] },
      };
    }

    if (error.code === "CONCURRENT_CHANGE") {
      return {
        success: false,
        message:
          "A concurrent change prevented registration. Please try again.",
      };
    }

    return {
      success: false,
      message: "Unable to register the club right now. Please try again.",
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/dashboard/clubs");
  revalidatePath("/admin/dashboard/users");

  return { success: true };
}
