import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken, decryptSecret } from "@/lib/totp";

export async function POST(req: Request) {
  const { email, token } = await req.json();

  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  if (!token || typeof token !== "string") {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { twoFactorEnabled: true, twoFactorSecret: true },
  });

  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: "Two-factor authentication is not enabled for this account" }, { status: 400 });
  }

  const isValid = verifyToken(token.trim(), decryptSecret(user.twoFactorSecret));
  if (!isValid) {
    return NextResponse.json({ error: "Invalid code. Please try again." }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}