"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error: string } | undefined> {
  // Determine redirect URL before sign-in because sign-in throws a redirect
  let url = callbackUrl || "/client/dashboard";
  if (!callbackUrl) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { role: true },
    });
    if (user?.role === "ADMIN") url = "/admin/dashboard";
    else if (user?.role === "TECHNICIAN") url = "/technician/dashboard";
  }

  try {
    await signIn("credentials", { email, password, redirectTo: url });
  } catch (error) {
    if (error instanceof AuthError) {
      const customCode = (error as AuthError & { code?: string }).code;
      if (customCode && customCode !== "CredentialsSignin") {
        return { error: customCode };
      }
      return { error: "Invalid credentials. Please try again." };
    }
    // Re-throw NEXT_REDIRECT or unexpected errors
    throw error;
  }
}
