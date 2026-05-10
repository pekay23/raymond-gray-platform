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
  // Dynamically resolve route based on user role to prevent unauthorized cross-portal traversal
  const user = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  let rolePath = "/client";
  if (user?.role === "ADMIN") rolePath = "/admin";
  else if (user?.role === "TECHNICIAN") rolePath = "/technician";

  // Default to the role's specific dashboard
  let url = `${rolePath}/dashboard`;

  // Only honor callbackUrl if it safely aligns with the authorized role ecosystem
  if (callbackUrl && callbackUrl.startsWith(rolePath)) {
    url = callbackUrl;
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
