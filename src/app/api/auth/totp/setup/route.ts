import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { generateSecret, generateQRCodeDataURL, encryptSecret } from "@/lib/totp";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const result = await requireAuth();
  if ("error" in result) return result.error;

  const { session } = result;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorEnabled: true, email: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // If TOTP is already enabled, don't generate a new secret
  if (user.twoFactorEnabled) {
    return NextResponse.json({ enabled: true, email: user.email });
  }

  // Generate a new secret and store it temporarily
  const secret = generateSecret();
  const qrCode = await generateQRCodeDataURL(secret, user.email ?? session.user.email ?? "user");

  // Store the pending secret in the user record
  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorSecret: encryptSecret(secret) },
  });

  return NextResponse.json({
    enabled: false,
    secret,
    qrCode,
    email: user.email ?? session.user.email,
  });
}