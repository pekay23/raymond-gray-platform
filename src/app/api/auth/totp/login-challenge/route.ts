import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email || typeof email !== "string") {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { twoFactorEnabled: true },
  });

  if (!user) {
    // Don't reveal whether the user exists
    return NextResponse.json({ requiresTwoFactor: false });
  }

  return NextResponse.json({ requiresTwoFactor: user.twoFactorEnabled });
}