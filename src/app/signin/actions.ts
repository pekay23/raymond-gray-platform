"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { prisma } from "@/lib/prisma";

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error: string } | undefined> {
  const supabase = createClient(await cookies());
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("not confirmed") || msg.includes("not verified")) {
      return { error: "Please verify your email before signing in." };
    }
    return { error: "Invalid credentials. Please try again." };
  }

  // Resolve the destination by role to prevent cross-portal traversal.
  const user = await prisma.user.findFirst({ where: { email }, select: { role: true } });
  let rolePath = "/client";
  if (user?.role === "ADMIN") rolePath = "/admin";
  else if (user?.role === "TECHNICIAN") rolePath = "/technician";

  let url = `${rolePath}/dashboard`;
  if (callbackUrl && callbackUrl.startsWith(rolePath)) url = callbackUrl;

  redirect(url); // throws NEXT_REDIRECT
}
