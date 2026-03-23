"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function authenticate(
  email: string,
  password: string,
  callbackUrl?: string | null
): Promise<{ error: string }> {
  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "Invalid credentials. Please try again." };
      }
      const msg = (error as AuthError & { code?: string }).code;
      return { error: msg || "Something went wrong." };
    }
    // Re-throw NEXT_REDIRECT or unexpected errors
    throw error;
  }

  // Auth succeeded — determine redirect target
  if (callbackUrl) {
    redirect(callbackUrl);
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  if (user?.role === "ADMIN") redirect("/admin/dashboard");
  else if (user?.role === "TECHNICIAN") redirect("/technician/dashboard");
  else redirect("/client/dashboard");
}
