import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { verifyToken, decryptSecret } from "@/lib/totp";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const result = await requireAuth();
  if ("error" in result) return result.error;

  const { session } = result;
  const { token } = await req.json().catch(() => ({ token: undefined }));

  if (!token || typeof token !== "string") {
    return NextResponse.json(
      { error: "Enter your current authenticator code to disable two-factor authentication." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorEnabled: true, twoFactorSecret: true },
  });

  if (!user?.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json(
      { error: "Two-factor authentication is not enabled for this account." },
      { status: 400 }
    );
  }

  // Re-verify identity: a valid TOTP code is required to turn 2FA off, so a
  // hijacked session alone cannot strip the second factor.
  if (!verifyToken(token.trim(), decryptSecret(user.twoFactorSecret))) {
    return NextResponse.json({ error: "Invalid code. Please try again." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorSecret: null, twoFactorEnabled: false },
  });

  return NextResponse.json({ success: true });
}
