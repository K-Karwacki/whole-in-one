
export function getSignInRedirect(
    callbackUrl: string | string[] | undefined,
) {
  const fallback = "/dashboard";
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
      pathname.startsWith("/api/auth/") ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/members" ||
      pathname.startsWith("/members/")
  ) {
    return fallback;
  }

  return `${pathname}${search}${hash}`;
}
