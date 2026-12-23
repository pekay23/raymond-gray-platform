"use server";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { nextAuthAuth, signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import crypto from "crypto";
import { redirect } from "next/navigation";
import {
  SHARED_AUTH_LINK_COOKIE,
  SHARED_AUTH_PROVIDER_ID,
  hasSharedAuthConfig,
  issueSharedAuthLinkIntent,
} from "@/lib/shared-auth-link";

async function generateLoginToken(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.passkeyChallenge.create({
    data: {
      userId,
      challenge: token,
      type: "login_token",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 mins
    },
  });
  return token;
}

/** Role-aware post-login destination, honoring a same-portal callbackUrl. */
function destinationForRole(role: string | null | undefined, callbackUrl?: string | null) {
  let rolePath = "/client";
  if (role === "ADMIN" || role === "SUPER_ADMIN") rolePath = "/admin";
  else if (role === "STAFF") rolePath = "/staff";
  else if (role === "TECHNICIAN") rolePath = "/technician";
  if (callbackUrl === "/auth/link") return callbackUrl;
  if (callbackUrl && callbackUrl.startsWith(rolePath)) return callbackUrl;
  return `${rolePath}/dashboard`;
}

function safeCallbackPath(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/";
  try {
    const parsed = new URL(value, "https://raymond-gray.org");
    if (parsed.origin !== "https://raymond-gray.org") return "/";
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/";
  }
}

export async function signInWithSharedAuth(formData: FormData) {
  if (!hasSharedAuthConfig()) redirect("/signin?error=shared_auth_unavailable");
  await signIn(SHARED_AUTH_PROVIDER_ID, {
    redirectTo: safeCallbackPath(formData.get("callbackUrl")),
  });
}

export async function linkSharedAuthAccount() {
  if (!hasSharedAuthConfig() || !process.env.NEXTAUTH_SECRET) {
    redirect("/auth/link?error=shared_auth_unavailable");
  }

  const session = await nextAuthAuth();
  if (!session?.user?.id || session.user.status !== "APPROVED") {
    redirect("/signin?callbackUrl=%2Fauth%2Flink");
  }

  const cookieStore = await cookies();
  if (cookieStore.get("impersonate_id")) {
    redirect("/auth/link?error=impersonation");
  }

  const existingLink = await prisma.account.findFirst({
    where: { provider: SHARED_AUTH_PROVIDER_ID, userId: session.user.id },
    select: { id: true },
  });
  if (existingLink) redirect("/auth/link?linked=1");

  cookieStore.set(
    SHARED_AUTH_LINK_COOKIE,
    issueSharedAuthLinkIntent(session.user.id, process.env.NEXTAUTH_SECRET),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 10 * 60,
    }
  );

  await signIn(SHARED_AUTH_PROVIDER_ID, {
    redirectTo: "/auth/link/complete",
  }, {
    prompt: "login",
  });
}

async function verifyPassword(hash: string, password: string): Promise<boolean> {
  let isValid=false;
  try {
    if (hash.startsWith("$argon2")) {
      if (process.env.RG_RUNTIME === "cloudflare") {
        const { verifyCloudflareLegacyArgon2 } = await import("@/lib/cloudflare-legacy-argon2");
        isValid = await verifyCloudflareLegacyArgon2(hash, password);
      } else {
        const argon2 = await import("argon2");
        isValid = await argon2.verify(hash, password);
      }
    } else {
      const bcrypt = await import("bcryptjs");
      isValid = await bcrypt.compare(password, hash);
    }
  } catch {
    return false;
  }

  return isValid;
}

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error: string; requiresTwoFactor?: boolean } | undefined> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, twoFactorEnabled: true, password: true, status: true },
  });

  if (!user || !user.password) {
    return { error: "Invalid credentials. Please try again." };
  }

  const isValid=await verifyPassword(user.password,password);
  if (!isValid) return { error: "Invalid credentials. Please try again." };

  if (user.status !== "APPROVED") {
    return { error: "Please wait for your account to be approved." };
  }

  if (user.twoFactorEnabled) {
    return { error: "", requiresTwoFactor: true };
  }

  const cookieStore = await cookies();
  cookieStore.delete("impersonate_id");

  try {
    const loginToken = await generateLoginToken(user.id);
    await signIn("credentials", {
      loginToken,
      redirectTo: destinationForRole(user.role, callbackUrl),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid credentials. Please try again." };
    }
    throw error;
  }
}

export async function completeTwoFactorLogin(
  email: string,
  password: string,
  token: string,
  callbackUrl?: string | null
): Promise<{ error: string } | undefined> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, twoFactorEnabled: true, twoFactorSecret: true, role: true, password: true, status: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { error: "Two-factor authentication is not enabled for this account." };
  }

  if (!user.password || user.status !== "APPROVED" || !(await verifyPassword(user.password,password))) return { error: "Invalid credentials. Please try again." };

  const { verifyToken, decryptSecret } = await import("@/lib/totp");
  if (!verifyToken(token.trim(), decryptSecret(user.twoFactorSecret))) {
    return { error: "Invalid code. Please try again." };
  }

  const cookieStore = await cookies();
  cookieStore.delete("impersonate_id");

  try {
    const loginToken = await generateLoginToken(user.id);
    await signIn("credentials", {
      loginToken,
      redirectTo: destinationForRole(user.role, callbackUrl),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid credentials. Please try again." };
    }
    throw error;
  }
}

export async function authenticatePasskey(
  loginToken: string
): Promise<{ error: string } | undefined> {
  const cookieStore = await cookies();
  cookieStore.delete("impersonate_id");

  try {
    await signIn("credentials", {
      loginToken,
      redirect: false, // We'll handle the redirect on the client
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Passkey verification failed. Please try again." };
    }
    throw error;
  }
}
