import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Fetch generic inquiries
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: {
        technician: { select: { name: true } }
      }
    });

    // Fetch vehicle bookings
    const vehicleBookings = await prisma.vehicleBooking.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: {
        technician: { select: { name: true } }
      }
    });

    // Normalize both into a common output interface
    const normalizedInquiries = inquiries.map(inq => ({
      id: `INQ-${inq.id}`,
      rawId: inq.id.toString(),
      type: "Facility Inquiry",
      name: inq.name,
      email: inq.email,
      summary: inq.message,
      status: inq.status,
      createdAt: inq.createdAt,
      technician: inq.technician?.name || "Unassigned",
      link: `/admin/inquiries/${inq.id}`
    }));

    const normalizedVehicles = vehicleBookings.map(veh => ({
      id: veh.jobId || `VEH-${veh.id.slice(0,6)}`,
      rawId: veh.id,
      type: "Vehicle Service",
      name: veh.fullName,
      email: veh.email || "No Email",
      summary: `${veh.serviceType}: ${veh.vehicleMake} ${veh.vehicleModel} (${veh.regNumber})`,
      status: veh.status,
      createdAt: veh.createdAt,
      technician: veh.technician?.name || "Unassigned",
      link: `/admin/vehicle-bookings/${veh.id}` // Assumption on vehicle detail view link
    }));

    // Merge and sort descending by date
    const combined = [...normalizedInquiries, ...normalizedVehicles].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json(combined);
  } catch (error) {
    console.error("[Unified Ledger GET]", error);
    return NextResponse.json({ error: "Failed to load combined ledger" }, { status: 500 });
  }
}
