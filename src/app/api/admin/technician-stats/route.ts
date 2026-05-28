import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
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
      }
    });

    const stats = await Promise.all(technicians.map(async (tech) => {
      const activeCount = await prisma.vehicleBooking.count({
        where: {
          technicianId: tech.id,
          status: { in: ["BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"] },
        },
      });

      const pendingConfirmationCount = await prisma.vehicleBooking.count({
        where: {
          technicianId: tech.id,
          status: { in: ["BOOKED", "QUOTED", "APPROVED"] },
        },
      });

      const completedCount = tech._count.vehicleJobs - activeCount;

      const lastJob = await prisma.vehicleBooking.findFirst({
        where: { technicianId: tech.id },
        orderBy: { updatedAt: 'desc' },
        select: { updatedAt: true },
      });

      return {
        ...tech,
        activeCount,
        pendingConfirmationCount,
        completedCount,
        lastActivity: lastJob?.updatedAt || null,
      };
    }));

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[Admin Tech Stats GET]", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
