"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { prisma } from "@/lib/prisma";

/** Role-aware post-login destination, honoring a same-portal callbackUrl. */
function destinationForRole(role: string | null | undefined, callbackUrl?: string | null) {
  // Keep in sync with getRoleDashboard() in middleware.ts.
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
  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("not verified")) {
      return { error: "Please verify your email before signing in." };
    }
    return { error: "Invalid credentials. Please try again." };
  }

  const user = await prisma.user.findFirst({
    where: { email },
    select: { role: true, twoFactorEnabled: true },
  });

  // 2FA: the password is valid, but the user is NOT yet authenticated. Clear the
  // session that signInWithPassword just created and require the TOTP step first,
  // otherwise the second factor would be trivially bypassable.
  if (user?.twoFactorEnabled) {
    await supabase.auth.signOut();
    return { error: "", requiresTwoFactor: true };
  }

  // Clear any existing impersonation state upon successful login
  const cookieStore = await cookies();
  cookieStore.delete("impersonate_id");

  redirect(destinationForRole(user?.role, callbackUrl)); // throws NEXT_REDIRECT
}

export async function completeTwoFactorLogin(
  email: string,
  password: string,
  token: string,
  callbackUrl?: string | null
): Promise<{ error: string } | undefined> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { twoFactorEnabled: true, twoFactorSecret: true, role: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { error: "Two-factor authentication is not enabled for this account." };
  }

  const { verifyToken, decryptSecret } = await import("@/lib/totp");
  if (!verifyToken(token.trim(), decryptSecret(user.twoFactorSecret))) {
    return { error: "Invalid code. Please try again." };
  }

  // TOTP verified — now establish the session by re-validating the password.
  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "Invalid credentials. Please try again." };
  }

  // Clear any existing impersonation state upon successful login
  const cookieStore = await cookies();
  cookieStore.delete("impersonate_id");

  redirect(destinationForRole(user.role, callbackUrl));
}
