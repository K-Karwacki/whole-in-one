
import { getToken } from "next-auth/jwt";
import { type NextRequest, NextResponse } from "next/server";

import { findStaff } from "@/server/db/authorization";
import { sessionClaimsSchema } from "@/schemas/auth";

const privateHeaders = {
  "Cache-Control": "private, no-store",
};

function redirect(
    request: NextRequest,
    destination: URL | string,
) {
  return NextResponse.redirect(
      new URL(destination, request.url),
      {
        status: 307,
        headers: privateHeaders,
      },
  );
}

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Disable obsolete administration and membership routes.
  if (
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/members" ||
      pathname.startsWith("/members/")
  ) {
    if (
        request.method !== "GET" &&
        request.method !== "HEAD"
    ) {
      return new NextResponse(null, {
        status: 403,
        headers: privateHeaders,
      });
    }

    return redirect(request, "/forbidden");
  }

  // Server Actions perform their own authentication checks.
  if (
      request.method !== "GET" &&
      request.method !== "HEAD"
  ) {
    return NextResponse.next();
  }

  const token = await getToken({ req: request });
  const claims = sessionClaimsSchema.safeParse(token);

  if (!claims.success) {
    if (token) {
      console.warn(
          "Rejected a session with invalid identity claims.",
      );
    }

    const signInUrl = new URL("/signin", request.url);

    signInUrl.searchParams.set(
        "callbackUrl",
        `${pathname}${search}`,
    );

    return redirect(request, signInUrl);
  }

  const staff = await findStaff(claims.data.sub);

  if (!staff) {
    return redirect(request, "/forbidden");
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/members/:path*",
    "/dashboard/:path*",
    "/categories/:path*",
    "/products/:path*",
    "/stock/:path*",
    "/history/:path*",
    "/search/:path*",
    "/low-stock/:path*",
  ],
};
