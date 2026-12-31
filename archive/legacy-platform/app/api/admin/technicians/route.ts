import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const techs = await prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        specialty: true,
        status: true,
        baseFacilityId: true,
        baseFacility: { select: { id: true, name: true } },
        skills: { select: { id: true, name: true, color: true } },
        _count: {
          select: {
            assignedJobs: { where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } } },
            vehicleJobs: { where: { status: { in: ["BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"] } } },
            assignedTasks: { where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } } },
          },
        },
      },
    });
    return NextResponse.json(techs);
  } catch (error) {
    console.error("[Admin Technicians GET]", error);
    return NextResponse.json({ error: "Failed to fetch technicians" }, { status: 500 });
  }
}
