import { getToken } from "next-auth/jwt";
import { type NextRequest, NextResponse } from "next/server";

import { findAdmin, findMember, type MemberRole } from "@/server/db/authorization";
import { sessionClaimsSchema } from "@/schemas/auth";

const privateHeaders = { "Cache-Control": "private, no-store" };

type AccessRule = {
  prefix: string;
  isAllowed(userId: string): Promise<boolean>;
};

function clubRole(...roles: MemberRole[]) {
  return async (userId: string) => {
    const member = await findMember(userId);

    return member !== null && roles.includes(member.role);
  };
}

// Keep the prefixes in sync with `config.matcher`, which must stay a static literal.
const accessRules: AccessRule[] = [
  {
    prefix: "/admin",
    isAllowed: async (userId) => (await findAdmin(userId)) !== null,
  },
  { prefix: "/dashboard", isAllowed: clubRole("OWNER", "STAFF") },
  { prefix: "/members", isAllowed: clubRole("OWNER") },
  { prefix: "/products", isAllowed: clubRole("OWNER", "STAFF") },
];

function redirect(request: NextRequest, destination: URL | string) {
  return NextResponse.redirect(new URL(destination, request.url), {
    status: 307,
    headers: privateHeaders,
  });
}

// Pre-render checks provide HTTP redirects; data operations still authorize independently.
export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Actions run their own guards and use Next.js's action redirect protocol.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const token = await getToken({ req: request });
  const claims = sessionClaimsSchema.safeParse(token);

  if (!claims.success) {
    if (token) {
      console.warn("Rejected a session with invalid identity claims.");
    }
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return redirect(request, signInUrl);
  }

  const rule = accessRules.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!rule || !(await rule.isAllowed(claims.data.sub))) {
    return redirect(request, "/forbidden");
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/members/:path*",
    "/products/:path*",
  ],
};
