import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { HIDDEN_ROLES } from "@/lib/types";
import { Role } from "@/generated/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const [inquiries, users, companies, equipment, tasks, vehicleBookings] = await Promise.all([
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
      prisma.user.findMany({
        where: {
          role: { notIn: HIDDEN_ROLES as Role[] },
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, name: true, role: true }
      }),
      prisma.company.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { industry: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, name: true, status: true, industry: true }
      }),
      prisma.equipment.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { assetTag: { contains: query, mode: 'insensitive' } },
            { serial: { contains: query, mode: 'insensitive' } },
            { location: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, name: true, status: true, assetTag: true }
      }),
      prisma.task.findMany({
        where: {
          OR: [
            { ref: { contains: query, mode: 'insensitive' } },
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, ref: true, title: true, status: true, priority: true }
      }),
      prisma.vehicleBooking.findMany({
        where: {
          OR: [
            { fullName: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { vehicleMake: { contains: query, mode: 'insensitive' } },
            { vehicleModel: { contains: query, mode: 'insensitive' } },
            { regNumber: { contains: query, mode: 'insensitive' } },
            { jobId: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 4,
        select: { id: true, jobId: true, fullName: true, status: true, vehicleMake: true }
      })
    ]);

    const results = [
      ...inquiries.map(i => ({ id: i.id, type: 'INQUIRY', title: i.name, subtitle: `Facility Request (${i.status})`, url: `/admin/inquiries/${i.id}` })),
      ...users.map(u => ({ id: u.id, type: 'USER', title: u.name || "Unknown", subtitle: `${u.role} Account`, url: `/admin/users` })),
      ...companies.map(c => ({ id: c.id, type: 'COMPANY', title: c.name, subtitle: `${c.industry || "Client"} (${c.status})`, url: `/admin/companies/${c.id}` })),
      ...equipment.map(e => ({ id: e.id, type: 'EQUIPMENT', title: e.name, subtitle: `${e.assetTag || "Asset"} (${e.status})`, url: `/admin/equipment` })),
      ...tasks.map(t => ({ id: t.id, type: 'TASK', title: `${t.ref} - ${t.title}`, subtitle: `${t.priority} priority (${t.status})`, url: `/admin/tasks` })),
      ...vehicleBookings.map(v => ({ id: v.id, type: 'VEHICLE', title: v.fullName, subtitle: `Vehicle Job (${v.status})`, url: `/admin/vehicle-bookings/${v.id}` }))
    ];

    return NextResponse.json({ results });

  } catch (error) {
    console.error("[Universal Search Fail]", error);
    return NextResponse.json({ results: [] });
  }
}
