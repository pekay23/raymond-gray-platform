import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-helpers";

export async function GET() {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;

  try {
    const idCards = await prisma.digitalIdCard.findMany({
      orderBy: { issuedAt: "desc" },
      include: {
        user: { select: { name: true, email: true, image: true } },
      },
    });

    return NextResponse.json({ success: true, data: idCards });
  } catch (error) {
    console.error("Error fetching ID cards:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
