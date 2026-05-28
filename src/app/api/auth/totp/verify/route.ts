import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { verifyToken, decryptSecret } from "@/lib/totp";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const result = await requireAuth();
  if ("error" in result) return result.error;

  const { session } = result;
  const { token } = await req.json();

  if (!token || typeof token !== "string") {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorSecret: true, twoFactorEnabled: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.twoFactorEnabled) {
    return NextResponse.json({ error: "Two-factor authentication is already enabled" }, { status: 400 });
  }

  if (!user.twoFactorSecret) {
    return NextResponse.json({ error: "No pending TOTP setup. Generate a secret first." }, { status: 400 });
  }

  const isValid = verifyToken(token.trim(), decryptSecret(user.twoFactorSecret));
  if (!isValid) {
    return NextResponse.json({ error: "Invalid code. Please try again." }, { status: 400 });
  }

  // Enable TOTP
  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorEnabled: true },
  });

  return NextResponse.json({ success: true });
}