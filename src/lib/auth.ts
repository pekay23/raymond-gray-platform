import NextAuth, { customFetch } from "next-auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/types";
import {
  SHARED_AUTH_LINK_COOKIE,
  SHARED_AUTH_PROVIDER_ID,
  hasSharedAuthConfig,
  verifySharedAuthLinkIntent,
} from "@/lib/shared-auth-link";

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

const stagedIdentityFetch: typeof fetch = async (input,init) => {
  const req = new Request(input,init),url=new URL(req.url);
  const issuer="https://raymond-gray-auth-staging.mazisiparkes.workers.dev";
  const {env}=getCloudflareContext();
  const bindings=env as unknown as {AUTH_IDENTITY?:{fetch(r:Request):Promise<Response>};AUTH_PRODUCTION?:{fetch(r:Request):Promise<Response>};OIDC_AUTH_STAGE_GATE_TOKEN?:string};
  if(process.env.RG_PLATFORM_AUTH_SERVICE==="production"){
    if(process.env.RG_PLATFORM_FIXTURE_SCHEMA||process.env.OIDC_ISSUER!=="https://auth.raymond-gray.org/api/auth"||url.origin!=="https://auth.raymond-gray.org"||!url.pathname.startsWith("/api/auth/")||!bindings.AUTH_PRODUCTION||bindings.OIDC_AUTH_STAGE_GATE_TOKEN)throw Error("Canonical production identity binding rejected request");
    return bindings.AUTH_PRODUCTION.fetch(new Request(req,{redirect:"manual"}));
  }
  if(process.env.RG_PLATFORM_FIXTURE_SCHEMA!=="cloudflare_migration_fixture" || process.env.OIDC_ISSUER!==issuer+"/api/auth" || url.origin!==issuer || !url.pathname.startsWith("/api/auth/") || !bindings.AUTH_IDENTITY || !bindings.OIDC_AUTH_STAGE_GATE_TOKEN) throw new Error("Isolated identity binding guard rejected request");
  const headers=new Headers(req.headers);headers.set("x-rg-staging-token",bindings.OIDC_AUTH_STAGE_GATE_TOKEN);
  return bindings.AUTH_IDENTITY.fetch(new Request(req,{headers,redirect:"manual"}));
};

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
    ...(hasSharedAuthConfig() ? [{
      id: SHARED_AUTH_PROVIDER_ID,
      name: "Raymond Gray Auth",
      type: "oidc" as const,
      issuer: process.env.OIDC_ISSUER!,
      clientId: process.env.OIDC_CLIENT_ID!,
      clientSecret: process.env.OIDC_CLIENT_SECRET!,
      checks: ["pkce", "state", "nonce"] as ("pkce" | "state" | "nonce")[],
      ...((process.env.RG_PLATFORM_FIXTURE_SCHEMA||process.env.RG_PLATFORM_AUTH_SERVICE==="production") ? {[customFetch]:stagedIdentityFetch} : {}),
    }] : []),
  ],
  callbacks: {
    async signIn({ account }) {
      if (account?.provider !== SHARED_AUTH_PROVIDER_ID) return true;
      if (!account.providerAccountId) return false;

      const linkedAccount = await prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: SHARED_AUTH_PROVIDER_ID,
            providerAccountId: account.providerAccountId,
          },
        },
        include: { user: { select: { status: true } } },
      });
      if (linkedAccount) {
        return linkedAccount.user.status === "APPROVED";
      }

      const cookieStore = await cookies();
      const intentToken = cookieStore.get(SHARED_AUTH_LINK_COOKIE)?.value;
      const intent = intentToken && process.env.NEXTAUTH_SECRET
        ? verifySharedAuthLinkIntent(intentToken, process.env.NEXTAUTH_SECRET)
        : null;
      const currentSession = await nextAuthAuth();
      const localUserId = currentSession?.user?.id;

      if (!intent || !localUserId || intent.userId !== localUserId || cookieStore.get("impersonate_id")) {
        cookieStore.delete(SHARED_AUTH_LINK_COOKIE);
        return new URL("/signin?error=account_not_linked", process.env.NEXTAUTH_URL || "https://raymond-gray.org").toString();
      }

      const localUser = await prisma.user.findUnique({
        where: { id: localUserId },
        select: { id: true, status: true },
      });
      if (!localUser || localUser.status !== "APPROVED") {
        cookieStore.delete(SHARED_AUTH_LINK_COOKIE);
        return new URL("/signin?error=account_not_linked", process.env.NEXTAUTH_URL || "https://raymond-gray.org").toString();
      }

      try {
        await prisma.$transaction(async (tx) => {
          const existingExternalIdentity = await tx.account.findUnique({
            where: {
              provider_providerAccountId: {
                provider: SHARED_AUTH_PROVIDER_ID,
                providerAccountId: account.providerAccountId,
              },
            },
            select: { userId: true },
          });
          if (existingExternalIdentity) {
            if (existingExternalIdentity.userId !== localUserId) throw new Error("Shared identity is already linked");
            return;
          }

          const existingUserIdentity = await tx.account.findFirst({
            where: { provider: SHARED_AUTH_PROVIDER_ID, userId: localUserId },
            select: { id: true },
          });
          if (existingUserIdentity) throw new Error("Platform account already has a shared identity");

          await tx.account.create({
            data: {
              userId: localUserId,
              type: "oidc",
              provider: SHARED_AUTH_PROVIDER_ID,
              providerAccountId: account.providerAccountId,
            },
          });
        });
      } catch {
        cookieStore.delete(SHARED_AUTH_LINK_COOKIE);
        return new URL("/signin?error=account_not_linked", process.env.NEXTAUTH_URL || "https://raymond-gray.org").toString();
      }

      cookieStore.delete(SHARED_AUTH_LINK_COOKIE);
      return new URL("/auth/link/complete", process.env.NEXTAUTH_URL || "https://raymond-gray.org").toString();
    },
    async jwt({ token, user, account }) {
      if (account?.provider === SHARED_AUTH_PROVIDER_ID && account.providerAccountId) {
        const linkedAccount = await prisma.account.findUnique({
          where: {
            provider_providerAccountId: {
              provider: SHARED_AUTH_PROVIDER_ID,
              providerAccountId: account.providerAccountId,
            },
          },
          include: { user: true },
        });
        if (linkedAccount?.user.status === "APPROVED") {
          const u = linkedAccount.user;
          token.role = u.role;
          token.status = u.status;
          token.id = u.id;
          token.displayId = u.displayId;
          token.authId = u.authId ?? u.id;
          token.isSystemAccount = u.isSystemAccount;
          token.staffDepartment = u.staffDepartment ?? null;
          token.emailVerified = u.emailVerified;
        }
      } else if (user) {
        const u = user as unknown as AppSession["user"];
        token.role = u.role;
        token.status = u.status;
        token.id = u.id;
        token.displayId = u.displayId;
        token.authId = u.authId;
        token.isSystemAccount = u.isSystemAccount;
        token.staffDepartment = u.staffDepartment ?? null;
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
