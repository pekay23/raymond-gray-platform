import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { subMonths, format } from "date-fns";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Use raw SQL queries to fully bypass Prisma schema-caching memory locks!
    
    // 1. General Totals
    const vehicleSum: any[] = await prisma.$queryRaw`SELECT SUM("approvedAmount") as sum, COUNT("id")::int as count FROM "VehicleBooking"`;
    const facilitySum: any[] = await prisma.$queryRaw`SELECT SUM("approvedAmount") as sum, COUNT("id")::int as count FROM "Inquiry"`;

    const totalRevenue = Number(vehicleSum[0]?.sum || 0) + Number(facilitySum[0]?.sum || 0);
    const totalOrders = Number(vehicleSum[0]?.count || 0) + Number(facilitySum[0]?.count || 0);

    // 2. Group By Status
    const rawFacStats: any[] = await prisma.$queryRaw`SELECT "status", COUNT("id")::int as count FROM "Inquiry" GROUP BY "status"`;
    const rawVehStats: any[] = await prisma.$queryRaw`SELECT "status", COUNT("id")::int as count FROM "VehicleBooking" GROUP BY "status"`;

    // 3. Timeline data extraction (Fetch raw PAID records last 6 months)
    const sixMonthsAgo = subMonths(new Date(), 6);
    
    // Execute raw selects to avoid schema object validator triggers completely
    const facPaidRaw: any[] = await prisma.$queryRaw`SELECT "approvedAmount", "updatedAt" FROM "Inquiry" WHERE "paymentStatus" = 'PAID' AND "updatedAt" >= ${sixMonthsAgo}`;
    const vehPaidRaw: any[] = await prisma.$queryRaw`SELECT "approvedAmount", "updatedAt" FROM "VehicleBooking" WHERE "paymentStatus" = 'PAID' AND "updatedAt" >= ${sixMonthsAgo}`;

    // Mapping time series roll-up in JS memory
    const monthlyMap: Record<string, { month: string, facility: number, vehicle: number, total: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      const label = format(d, "MMM");
      monthlyMap[label] = { month: label, facility: 0, vehicle: 0, total: 0 };
    }

    facPaidRaw.forEach(p => {
      const date = new Date(p.updatedAt);
      const lbl = format(date, "MMM");
      if (monthlyMap[lbl]) {
         monthlyMap[lbl].facility += Number(p.approvedAmount || 0);
         monthlyMap[lbl].total += Number(p.approvedAmount || 0);
      }
    });

    vehPaidRaw.forEach(p => {
      const date = new Date(p.updatedAt);
      const lbl = format(date, "MMM");
      if (monthlyMap[lbl]) {
         monthlyMap[lbl].vehicle += Number(p.approvedAmount || 0);
         monthlyMap[lbl].total += Number(p.approvedAmount || 0);
      }
    });

    const payload = {
      overview: {
        totalRevenue,
        totalOrders,
        facilitiesCount: Number(facilitySum[0]?.count || 0),
        vehiclesCount: Number(vehicleSum[0]?.count || 0)
      },
      timeline: Object.values(monthlyMap),
      breakdowns: {
        facilities: rawFacStats.map(s => ({ name: String(s.status), value: Number(s.count) })),
        vehicles: rawVehStats.map(s => ({ name: String(s.status), value: Number(s.count) }))
      }
    };

    // ABSOLUTE SAFETY VALVE: Deep Clean payload removing potential hidden BigInt objects from Prisma!
    const safePayload = JSON.parse(JSON.stringify(payload, (key, value) => 
      typeof value === 'bigint' ? Number(value) : value
    ));

    return NextResponse.json(safePayload);

  } catch (error: any) {
    console.error("[Raw Report SQL Error]", error);
    return NextResponse.json({ error: "Runtime execution failure", details: error?.message || "Unknown" }, { status: 500 });
  }
}
