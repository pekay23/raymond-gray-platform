import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

export async function GET() {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  try {
    const [total, open, critical, resolved] = await Promise.all([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: "OPEN" } }),
      prisma.complaint.count({ where: { priority: "CRITICAL" } }),
      prisma.complaint.count({ where: { status: "RESOLVED" } }),
    ]);

    return NextResponse.json({
      total,
      open,
      critical,
      resolved,
    });
  } catch (e) {
    return apiError("Failed to fetch complaint stats", 500, e);
  }
}
