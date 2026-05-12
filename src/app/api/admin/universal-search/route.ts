import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const [inquiries, vehicles, users] = await Promise.all([
      prisma.inquiry.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { message: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, name: true, status: true }
      }),
      prisma.vehicleBooking.findMany({
        where: {
          OR: [
            { fullName: { contains: query, mode: 'insensitive' } },
            { vehicleMake: { contains: query, mode: 'insensitive' } },
            { vehicleModel: { contains: query, mode: 'insensitive' } },
            { regNumber: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, fullName: true, status: true, vehicleMake: true, vehicleModel: true }
      }),
      prisma.user.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, name: true, role: true }
      })
    ]);

    const results = [
      ...inquiries.map(i => ({ id: i.id, type: 'INQUIRY', title: i.name, subtitle: `Facility Request (${i.status})`, url: `/admin/inquiries/${i.id}` })),
      ...vehicles.map(v => ({ id: v.id, type: 'VEHICLE', title: v.fullName, subtitle: `${v.vehicleMake} ${v.vehicleModel} (${v.status})`, url: `/admin/vehicle-bookings/${v.id}` })),
      ...users.map(u => ({ id: u.id, type: 'USER', title: u.name || "Unknown", subtitle: `${u.role} Account`, url: `/admin/users` }))
    ];

    return NextResponse.json({ results });

  } catch (error) {
    console.error("[Universal Search Fail]", error);
    return NextResponse.json({ results: [] });
  }
}
