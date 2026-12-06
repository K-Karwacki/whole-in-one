import type { PlatformRole } from "@/generated/prisma/enums";

export function getSignInRedirect(
  callbackUrl: string | string[] | undefined,
  platformRole: PlatformRole,
  hasDashboardAccess = false,
) {
  const fallback =
    platformRole === "ADMIN" ? "/admin" : hasDashboardAccess ? "/dashboard" : "/";
  const origin = "https://whole-in-one.invalid";

  if (
    typeof callbackUrl !== "string" ||
    !callbackUrl.startsWith("/") ||
    callbackUrl.startsWith("//") ||
    callbackUrl.includes("\\") ||
    !URL.canParse(callbackUrl, origin)
  ) {
    return fallback;
  }

  const destination = new URL(callbackUrl, origin);
  const { pathname, search, hash } = destination;

  if (
    destination.origin !== origin ||
    pathname.startsWith("//") ||
    pathname === "/signin" ||
    pathname.startsWith("/signin/") ||
    pathname === "/api/auth" ||
    pathname.startsWith("/api/auth/")
  ) {
    return fallback;
  }

  return `${pathname}${search}${hash}`;
}
