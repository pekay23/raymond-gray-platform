"use server";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import crypto from "crypto";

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
  if (callbackUrl && callbackUrl.startsWith(rolePath)) return callbackUrl;
  return `${rolePath}/dashboard`;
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

  let isValid = false;
  try {
    if (user.password.startsWith("$argon2")) {
      const argon2 = await import("argon2");
      isValid = await argon2.verify(user.password, password);
    } else {
      const bcrypt = await import("bcryptjs");
      isValid = await bcrypt.compare(password, user.password);
    }
  } catch {
    return { error: "Invalid credentials. Please try again." };
  }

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
    select: { id: true, twoFactorEnabled: true, twoFactorSecret: true, role: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { error: "Two-factor authentication is not enabled for this account." };
  }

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
