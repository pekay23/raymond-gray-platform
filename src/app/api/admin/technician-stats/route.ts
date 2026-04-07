import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const technicians = await prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        _count: {
          select: {
            vehicleJobs: true,
          }
        },
        vehicleJobs: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            jobId: true,
            status: true,
            vehicleMake: true,
            vehicleModel: true,
            updatedAt: true,
            createdAt: true,
          }
        }
      }
    });

    const stats = technicians.map(tech => {
      const activeJobs = tech.vehicleJobs.filter(j => 
        ["BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"].includes(j.status)
      );
      
      const pendingConfirmation = tech.vehicleJobs.filter(j => 
        ["BOOKED", "QUOTED", "APPROVED"].includes(j.status)
      );

      const completedJobsCount = tech._count.vehicleJobs - activeJobs.length;

      return {
        ...tech,
        activeCount: activeJobs.length,
        pendingConfirmationCount: pendingConfirmation.length,
        completedCount: completedJobsCount,
        lastActivity: tech.vehicleJobs[0]?.updatedAt || null,
      };
    });

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[Admin Tech Stats GET]", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
