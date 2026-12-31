import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));
  const q = sp.get("q")?.trim().toLowerCase();
  const type = sp.get("type")?.trim();
  const wantInquiries = !type || type === "ALL" || type === "Facility Inquiry";
  const wantVehicles = !type || type === "ALL" || type === "Vehicle Service";

  try {
    // A merged ledger across two tables — fetch (bounded), normalize, filter,
    // sort, then slice server-side so the client only receives one page.
    const [inquiries, vehicleBookings] = await Promise.all([
      wantInquiries
        ? prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 1000, include: { technician: { select: { name: true } } } })
        : Promise.resolve([]),
      wantVehicles
        ? prisma.vehicleBooking.findMany({ orderBy: { createdAt: "desc" }, take: 1000, include: { technician: { select: { name: true } } } })
        : Promise.resolve([]),
    ]);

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

    // Merge, filter by search, sort descending by date, then slice to one page.
    let combined = [...normalizedInquiries, ...normalizedVehicles];
    if (q) {
      combined = combined.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      );
    }
    combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = combined.length;
    const data = combined.slice((page - 1) * limit, page * limit);
    return NextResponse.json({ data, total, page, limit });
  } catch (error) {
    console.error("[Unified Ledger GET]", error);
    return NextResponse.json({ error: "Failed to load combined ledger" }, { status: 500 });
  }
}
