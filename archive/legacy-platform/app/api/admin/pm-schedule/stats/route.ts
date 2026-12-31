import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

export async function GET() {
  const r = await requireStaffCapability("pm");
  if ("error" in r) return r.error;

  try {
    const [total, scheduled, overdue, done] = await Promise.all([
      prisma.preventiveMaintenance.count(),
      prisma.preventiveMaintenance.count({ where: { status: "SCHEDULED" } }),
      prisma.preventiveMaintenance.count({ where: { status: "OVERDUE" } }),
      prisma.preventiveMaintenance.count({ where: { status: "DONE" } }),
    ]);

    return NextResponse.json({
      total,
      scheduled,
      overdue,
      done,
    });
  } catch (e) {
    return apiError("Failed to fetch PM stats", 500, e);
  }
}
