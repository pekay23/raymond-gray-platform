import NextAuth, { CredentialsSignin } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { rateLimit } from "@/lib/rate-limit";
import type { Role } from "@prisma/client";
import type { Adapter } from "next-auth/adapters";

class TooManyAttemptsError extends CredentialsSignin {
  code = "Too many login attempts. Please try again in 15 minutes.";
}

class EmailNotVerifiedError extends CredentialsSignin {
  code = "Please verify your email before signing in. Check your inbox for the verification link.";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma) as Adapter,
  logger: {
    // Suppress expected CredentialsSignin errors from flooding the console
    error: (error) => {
      if (error.name === "CredentialsSignin") return;
      console.error("[auth][error]", error);
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60,   // refresh token every hour
  },
  pages: {
    signIn: "/signin",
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

        // Email verification check disabled — re-enable when mailboxes are active
        // if (!user.emailVerified) {
        //   throw new EmailNotVerifiedError();
        // }

        return {
          id: user.id + "",
          email: user.email,
          name: user.name,
          role: user.role,
          emailVerified: user.emailVerified,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role as Role;
        token.emailVerified = user.emailVerified as Date | null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as Role;
        session.user.emailVerified = token.emailVerified as Date | null;
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
});
