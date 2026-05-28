"use server";

import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

/**
 * Server action to sign out the current user.
 * This ensures the Supabase session is destroyed server-side
 * and all auth cookies are properly cleared — including HttpOnly
 * cookies that the browser client cannot touch.
 */
export async function signOutAction() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Sign out from Supabase (revokes refresh token on their end)
  await supabase.auth.signOut();

  // Belt-and-suspenders: manually delete all Supabase auth cookies
  // in case signOut didn't clear them (e.g. stale chunk cookies).
  const allCookies = cookieStore.getAll();
  for (const cookie of allCookies) {
    if (cookie.name.startsWith("sb-")) {
      cookieStore.delete(cookie.name);
    }
  }

  // Clear impersonation state to prevent redirect loops on next login
  cookieStore.delete("impersonate_id");

  redirect("/signin");
}
