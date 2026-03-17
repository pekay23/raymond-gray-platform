"use server";

import { signIn, auth } from "@/lib/auth";
import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export async function authenticate(
  email: string,
  password: string
): Promise<{ error?: string; role?: string | null }> {
  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    if (error instanceof AuthError) {
      const code = (error as any).code;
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
