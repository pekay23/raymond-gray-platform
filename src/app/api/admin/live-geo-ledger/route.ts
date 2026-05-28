import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch active facility jobs with location
    const facilityJobs = await prisma.inquiry.findMany({
      where: {
        status: { in: ["ASSIGNED", "IN_PROGRESS"] },
        latitude: { not: null },
        longitude: { not: null }
      },
      select: {
        id: true,
        name: true,
        latitude: true,
        longitude: true,
        status: true,
        technician: { select: { name: true } }
      }
    });

    // 2. Fetch active vehicle jobs with location
    const vehicleJobs = await prisma.vehicleBooking.findMany({
      where: {
        status: { in: ["APPROVED", "IN_PROGRESS"] },
        latitude: { not: null },
        longitude: { not: null }
      },
      select: {
        id: true,
        jobId: true,
        fullName: true,
        latitude: true,
        longitude: true,
        status: true,
        vehicleMake: true,
        technician: { select: { name: true } }
      }
    });

    // 3. Fetch very recent arrivals (simulated moving tech coordinates)
    // In true production, you might use real-time web sockets or device tracking, 
    // but for this app we snapshot latest arrival events as active moving blips.
    const recentArrivals = await prisma.arrivalConfirmation.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      where: {
        latitude: { not: null },
        longitude: { not: null }
      }
    });

    // Standardized Point Projection
    const points = [
      ...facilityJobs.map(job => ({
        id: `FAC-${job.id}`,
        type: "FACILITY",
        lat: job.latitude,
        lng: job.longitude,
        label: `${job.name} (Facility)`,
        tech: job.technician?.name || "Unassigned",
        status: job.status
      })),
      ...vehicleJobs.map(job => ({
        id: `VEH-${job.id}`,
        type: "VEHICLE",
        lat: job.latitude,
        lng: job.longitude,
        label: `${job.fullName} (${job.vehicleMake})`,
        tech: job.technician?.name || "Unassigned",
        status: job.status
      })),
      ...recentArrivals.map(arr => ({
        id: `MOV-${arr.id}`,
        type: "TECH_LOCATION",
        lat: arr.latitude,
        lng: arr.longitude,
        label: `Tech Position (Ref: ${arr.workOrder})`,
        status: "ACTIVE_TRANSIT"
      }))
    ];

    return NextResponse.json(points);
  } catch (error) {
    console.error("[Live Geo Ledger Error]", error);
    return NextResponse.json({ error: "Failed to aggregate geo feeds" }, { status: 500 });
  }
}
