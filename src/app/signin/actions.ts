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
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("not verified")) {
      return { error: "Please verify your email before signing in." };
    }
    return { error: "Invalid credentials. Please try again." };
  }

  // Check if user has TOTP enabled and ensure claims are synced
  const user = await prisma.user.findFirst({
    where: { email },
    select: { id: true, role: true, status: true, authId: true, twoFactorEnabled: true },
  });

  if (user && data.user) {
    const claimsMatch =
      data.user.app_metadata?.role === user.role && data.user.app_metadata?.status === user.status;
    
    if (!claimsMatch || !user.authId) {
      const { supabaseAdmin } = await import("@/lib/supabase/admin");
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(data.user.id, {
        app_metadata: { role: user.role, status: user.status },
      });
      if (updateError) {
        console.error("Failed to update user app_metadata:", updateError);
      } else {
        // Refresh session to bake new claims into the JWT cookie
        await supabase.auth.refreshSession();
      }

      if (!user.authId) {
        await prisma.user.update({ where: { id: user.id }, data: { authId: data.user.id } });
      }
    }
  }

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
    select: { id: true, twoFactorEnabled: true, twoFactorSecret: true, role: true, status: true, authId: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return { error: "Two-factor authentication is not enabled for this account." };
  }

  const { verifyToken } = await import("@/lib/totp");
  const isValid = verifyToken(token.trim(), user.twoFactorSecret);
  if (!isValid) {
    return { error: "Invalid code. Please try again." };
  }

  // Ensure claims are synced after a successful 2FA
  const supabase = createClient(await cookies());
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (user && authUser) {
    const claimsMatch =
      authUser.app_metadata?.role === user.role && authUser.app_metadata?.status === user.status;
    
    if (!claimsMatch || !user.authId) {
      const { supabaseAdmin } = await import("@/lib/supabase/admin");
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        app_metadata: { role: user.role, status: user.status },
      });
      if (updateError) {
        console.error("Failed to update user app_metadata (2FA):", updateError);
      } else {
        await supabase.auth.refreshSession();
      }

      if (!user.authId) {
        await prisma.user.update({ where: { id: user.id }, data: { authId: authUser.id } });
      }
    }
  }

  // Resolve the destination by role
  let rolePath = "/client";
  if (user?.role === "ADMIN") rolePath = "/admin";
  else if (user?.role === "TECHNICIAN") rolePath = "/technician";

  let url = `${rolePath}/dashboard`;
  if (callbackUrl && callbackUrl.startsWith(rolePath)) url = callbackUrl;

  redirect(url);
}
