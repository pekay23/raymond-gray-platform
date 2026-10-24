import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-helpers";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  const authRes = await requireRole("ADMIN");
  if ("error" in authRes) return authRes.error;

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "ALL";
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "25", 10);
    const skip = (page - 1) * limit;

    const where: Prisma.UniversalRequestWhereInput = {};
    if (status !== "ALL") {
      where.status = status;
    }
    
    if (search) {
      where.OR = [
        { ref: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerEmail: { contains: search, mode: "insensitive" } },
        { sourceDomain: { contains: search, mode: "insensitive" } }
      ];
    }

    const [data, total] = await Promise.all([
      prisma.universalRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.universalRequest.count({ where })
    ]);

    return NextResponse.json({ data, total, page, limit });
  } catch (error: unknown) {
    console.error("Fetch Universal Requests Error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 });
  }
}
