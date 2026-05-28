import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const r = await requireAuth();
  if ("error" in r) return r.error;

  try {
    const idCard = await prisma.digitalIdCard.findUnique({
      where: { userId: r.session.user.id },
    });
    return NextResponse.json({ success: true, data: idCard ?? null });
  } catch (error) {
    console.error("Error fetching ID card:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
