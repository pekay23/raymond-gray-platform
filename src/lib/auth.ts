import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/types";

export interface AppSession {
  user: {
    id: string; // app User.id (cuid)
    displayId: string | null;
    authId: string; 
    email: string | null;
    name: string | null;
    image: string | null;
    role: Role;
    status: string;
    emailVerified: Date | null;
    isSystemAccount: boolean;
    staffDepartment?: string | null;
    originalAdminId?: string;
  };
}

export const { handlers, auth: nextAuthAuth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        loginToken: { label: "Login Token", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.loginToken) return null;
        
        const pt = await prisma.passkeyChallenge.findFirst({
          where: { challenge: credentials.loginToken as string, type: "login_token" },
        });
        if (!pt || pt.expiresAt < new Date()) return null;
        
        await prisma.passkeyChallenge.delete({ where: { id: pt.id } });
        
        const user = await prisma.user.findUnique({
          where: { id: pt.userId! },
        });
        
        if (user && user.status === "APPROVED") {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
            status: user.status,
            displayId: user.displayId,
            authId: user.authId ?? user.id,
            isSystemAccount: user.isSystemAccount,
            staffDepartment: user.staffDepartment,
            emailVerified: user.emailVerified,
          } as unknown as import("next-auth").User;
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as AppSession["user"];
        token.role = u.role;
        token.status = u.status;
        token.id = u.id;
        token.displayId = u.displayId;
        token.authId = u.authId;
        token.isSystemAccount = u.isSystemAccount;
        token.staffDepartment = u.staffDepartment;
        token.emailVerified = u.emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        const u = session.user as unknown as AppSession["user"];
        u.id = token.id as string;
        u.role = token.role as Role;
        u.status = token.status as string;
        u.displayId = token.displayId as string | null;
        u.authId = token.authId as string;
        u.isSystemAccount = token.isSystemAccount as boolean;
        u.staffDepartment = token.staffDepartment as string | null;
        u.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
  },
  session: { strategy: "jwt" },
});

import { cache } from "react";
import { cookies } from "next/headers";

/**
 * Wrapper around NextAuth auth() to support impersonation and return the AppSession shape.
 */
export const auth = cache(async (): Promise<AppSession | null> => {
  const session = await nextAuthAuth();
  if (!session || !session.user) return null;

  let finalProfile = session.user as unknown as AppSession["user"];

  // Impersonation logic for SUPER_ADMIN
  if (finalProfile.role === "SUPER_ADMIN") {
    const impersonateId = (await cookies()).get("impersonate_id")?.value;
    if (impersonateId) {
      const targetProfile = await prisma.user.findUnique({
        where: { id: impersonateId },
      });
      if (targetProfile) {
        finalProfile = {
          ...targetProfile,
          authId: targetProfile.authId ?? targetProfile.id,
          originalAdminId: session.user.id,
        };
      }
    }
  }

  return { user: finalProfile } as AppSession;
});
