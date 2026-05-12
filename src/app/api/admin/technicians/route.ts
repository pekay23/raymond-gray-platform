import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const techs = await prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      select: { 
        id: true, 
        name: true,
        specialty: true,
        _count: {
          select: {
            assignedJobs: {
              where: { status: { in: ["ASSIGNED", "IN_PROGRESS"] } }
            },
            vehicleJobs: {
              where: { status: { in: ["BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"] } }
            }
          }
        }
      }
    });
    return NextResponse.json(techs);
  } catch (error) {
    console.error("[Admin Technicians GET]", error);
    return NextResponse.json({ error: "Failed to fetch technicians" }, { status: 500 });
  }
}
