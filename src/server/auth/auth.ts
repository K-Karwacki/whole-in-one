
import "server-only";

import argon2 from "argon2";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { getPrisma } from "@/server/prisma";
import {
  credentialsSchema,
  sessionClaimsSchema,
} from "@/schemas/auth";

export const authOptions = {
  session: { strategy: "jwt" },

  pages: {
    signIn: "/signin",
    error: "/signin",
  },

  providers: [
    CredentialsProvider({
      name: "Email and password",

      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const result = credentialsSchema.safeParse(credentials);

        if (!result.success) return null;

        const { email, password } = result.data;

        const user = await getPrisma().user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            passwordHash: true,
          },
        });

        if (
            !user ||
            !(await argon2.verify(user.passwordHash, password))
        ) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
        };
      },
    }),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
      }

      return token;
    },

    session({ session, token }) {
      const { sub, email } = sessionClaimsSchema.parse(token);

      return {
        ...session,
        user: {
          id: sub,
          email,
        },
      };
    },
  },
} satisfies NextAuthOptions;
