import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const result = await requireAuth();
  if ("error" in result) return result.error;

  const { session } = result;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorSecret: null, twoFactorEnabled: false },
  });

  return NextResponse.json({ success: true });
}