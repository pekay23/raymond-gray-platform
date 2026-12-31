import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { subMonths, format } from "date-fns";

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. General Totals using Prisma aggregation API
    const vehicleAgg = await prisma.vehicleBooking.aggregate({
      _sum: { approvedAmount: true },
      _count: { id: true },
    });
    const facilityAgg = await prisma.inquiry.aggregate({
      _sum: { approvedAmount: true },
      _count: { id: true },
    });

    const totalRevenue = Number(vehicleAgg._sum.approvedAmount || 0) + Number(facilityAgg._sum.approvedAmount || 0);
    const totalOrders = vehicleAgg._count.id + facilityAgg._count.id;

    // 2. Group By Status (Prisma can't do arbitrary GROUP BY easily, keep raw SQL)
    const rawFacStats: { status: string; count: number | bigint }[] = await prisma.$queryRaw`SELECT "status", COUNT("id")::int as count FROM "Inquiry" GROUP BY "status"`;
    const rawVehStats: { status: string; count: number | bigint }[] = await prisma.$queryRaw`SELECT "status", COUNT("id")::int as count FROM "VehicleBooking" GROUP BY "status"`;

    // 3. Timeline data extraction (Fetch raw PAID records last 6 months)
    const sixMonthsAgo = subMonths(new Date(), 6);

    const facPaidRaw: { approvedAmount: number | null; updatedAt: Date }[] = await prisma.$queryRaw`SELECT "approvedAmount", "updatedAt" FROM "Inquiry" WHERE "paymentStatus" = 'PAID' AND "updatedAt" >= ${sixMonthsAgo}`;
    const vehPaidRaw: { approvedAmount: number | null; updatedAt: Date }[] = await prisma.$queryRaw`SELECT "approvedAmount", "updatedAt" FROM "VehicleBooking" WHERE "paymentStatus" = 'PAID' AND "updatedAt" >= ${sixMonthsAgo}`;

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
        facilitiesCount: facilityAgg._count.id,
        vehiclesCount: vehicleAgg._count.id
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

  } catch (error: unknown) {
    console.error("[Report Analytics Error]", error);
    return NextResponse.json(
      { error: "Runtime execution failure", details: process.env.NODE_ENV !== "production" ? (error as Error).message : undefined },
      { status: 500 }
    );
  }
}
