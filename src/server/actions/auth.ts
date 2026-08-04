"use server";

import { cookies } from "next/headers";
import { signOut } from "@/lib/auth";

/**
 * Server action to sign out the current user.
 */
export async function signOutAction() {
  const cookieStore = await cookies();

  // Belt-and-suspenders: manually delete auth cookies
  const allCookies = cookieStore.getAll();
  for (const cookie of allCookies) {
    if (cookie.name.startsWith("sb-") || cookie.name.startsWith("authjs.") || cookie.name.startsWith("__Secure-authjs.")) {
      cookieStore.delete(cookie.name);
    }
  }

  // Clear impersonation state to prevent redirect loops on next login
  cookieStore.delete("impersonate_id");

  await signOut({ redirectTo: "/signin" });
}
