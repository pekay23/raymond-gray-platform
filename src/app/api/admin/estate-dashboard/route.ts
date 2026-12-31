import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

export async function GET(req: Request) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  const sp = new URL(req.url).searchParams;
  const companyId = sp.get("companyId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;

  try {
    const whereBase = {
      ...(companyId && { companyId }),
      ...(facilityId && { facilityId }),
    };

    // Get basic stats
    const [
      totalComplaints,
      openComplaints,
      totalPMs,
      completedPMs,
      aiComplaints,
    ] = await Promise.all([
      prisma.complaint.count({ where: whereBase }),
      prisma.complaint.count({ where: { ...whereBase, status: { notIn: ["CLOSED", "RESOLVED"] } } }),
      prisma.preventiveMaintenance.count({ where: whereBase }),
      prisma.preventiveMaintenance.count({ where: { ...whereBase, status: "DONE" } }),
      prisma.complaint.aggregate({
        where: { ...whereBase, aiScore: { not: null } },
        _avg: { aiScore: true },
      }),
    ]);

    // Get recent complaints for the feed
    const recentComplaints = await prisma.complaint.findMany({
      where: whereBase,
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { facility: { select: { name: true } } },
    });

    // Get PMs due soon or overdue
    const upcomingPMs = await prisma.preventiveMaintenance.findMany({
      where: { ...whereBase, status: { notIn: ["DONE", "CANCELLED"] } },
      orderBy: { dueDate: "asc" },
      take: 5,
      include: { equipment: { select: { name: true } } },
    });

    return NextResponse.json({
      metrics: {
        totalComplaints,
        openComplaints,
        pmCompliance: totalPMs > 0 ? Math.round((completedPMs / totalPMs) * 100) : 100,
        avgAiConfidence: aiComplaints._avg.aiScore ? Math.round(aiComplaints._avg.aiScore) : null,
      },
      recentComplaints,
      upcomingPMs,
    });
  } catch (e) {
    return apiError("Failed to fetch dashboard data", 500, e);
  }
}
