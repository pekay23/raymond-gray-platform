import NextAuth, { CredentialsSignin } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { rateLimit } from "@/lib/rate-limit";
import type { Adapter } from "next-auth/adapters";
import { authConfig } from "./auth.config";

class TooManyAttemptsError extends CredentialsSignin {
  code = "Too many login attempts. Please try again in 15 minutes.";
}

class EmailNotVerifiedError extends CredentialsSignin {
  code = "Please verify your email before signing in. Check your inbox for the verification link.";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma) as Adapter,
  logger: {
    error: (error) => {
      console.error("[auth][error]", error);
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const { success } = rateLimit(`login:${email}`, { max: 5, windowMs: 15 * 60 * 1000 });
        if (!success) {
          throw new TooManyAttemptsError();
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await compare(password, user.password);
        if (!isPasswordValid) {
          return null;
        }

        if (!user.emailVerified) {
          throw new EmailNotVerifiedError();
        }

        return {
          id: user.id + "",
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          emailVerified: user.emailVerified,
        };
      },
    }),
  ],
});
