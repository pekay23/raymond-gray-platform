import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/types";

export const authConfig = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
    updateAge: 60 * 60,
  },
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: Role }).role;
        token.status = (user as { status: string }).status;
        token.emailVerified = (user as { emailVerified: Date | null }).emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as Role;
        session.user.status = token.status as string;
        session.user.emailVerified = token.emailVerified as Date | null;
        session.user.id = token.sub as string;
      }
      return session;
    },
    authorized() {
      // Always return true — let the custom middleware function handle all routing logic.
      // Returning false here would short-circuit and redirect before our middleware body runs.
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
