"use server";

import { signIn, auth } from "@/lib/auth";
import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { prisma } from "@/lib/prisma";

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error?: string; role?: string | null }> {
  let targetPath = callbackUrl || "/client/dashboard";
  
  if (!callbackUrl) {
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user?.role === "ADMIN") targetPath = "/admin/dashboard";
      else if (user?.role === "TECHNICIAN") targetPath = "/technician/dashboard";
    } catch (err) {
      console.error("Failed to fetch role during sign-in", err);
    }
  }
  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: targetPath,
    });
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    if (error instanceof AuthError) {
      const authErr = error as AuthError & { code?: string };
      const code = authErr.code;
      if (code && code !== "credentials") {
        return { error: code };
      }
      return { error: "Invalid credentials. Please try again." };
    }
    return { error: "Something went wrong." };
  }

  const session = await auth();
  return { role: session?.user?.role ?? null };
}

export async function getSessionRole() {
  const session = await auth();
  return session?.user?.role ?? null;
}
