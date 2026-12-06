import type { DefaultSession } from "next-auth";
import type { PlatformRole } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      platformRole: PlatformRole;
    } & DefaultSession["user"];
  }

  interface User {
    platformRole: PlatformRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    platformRole?: PlatformRole;
  }
}
