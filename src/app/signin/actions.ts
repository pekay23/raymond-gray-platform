"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { prisma } from "@/lib/prisma";

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error: string; requiresTwoFactor?: boolean } | undefined> {
  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("not verified")) {
      return { error: "Please verify your email before signing in." };
    }
    return { error: "Invalid credentials. Please try again." };
  }

  // Check if user has TOTP enabled
  const user = await prisma.user.findFirst({
    where: { email },
    select: { role: true, twoFactorEnabled: true },
  });

  if (user?.twoFactorEnabled) {
    // Don't redirect yet — signal frontend to show TOTP prompt
    return { error: "", requiresTwoFactor: true };
  }

  // Resolve the destination by role to prevent cross-portal traversal.
  let rolePath = "/client";
  if (user?.role === "ADMIN") rolePath = "/admin";
  else if (user?.role === "TECHNICIAN") rolePath = "/technician";

  let url = `${rolePath}/dashboard`;
  if (callbackUrl && callbackUrl.startsWith(rolePath)) url = callbackUrl;

  redirect(url); // throws NEXT_REDIRECT
}

export async function completeTwoFactorLogin(
  email: string,
  token: string,
  callbackUrl?: string | null
): Promise<{ error: string } | undefined> {
  // Verify the TOTP code
  const user = await prisma.user.findUnique({
    where: { email },
    select: { twoFactorEnabled: true, twoFactorSecret: true, role: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { error: "Two-factor authentication is not enabled for this account." };
  }

  const { verifyToken } = await import("@/lib/totp");
  const isValid = verifyToken(token.trim(), user.twoFactorSecret);
  if (!isValid) {
    return { error: "Invalid code. Please try again." };
  }

  // Resolve the destination by role
  let rolePath = "/client";
  if (user?.role === "ADMIN") rolePath = "/admin";
  else if (user?.role === "TECHNICIAN") rolePath = "/technician";

  let url = `${rolePath}/dashboard`;
  if (callbackUrl && callbackUrl.startsWith(rolePath)) url = callbackUrl;

  redirect(url);
}
