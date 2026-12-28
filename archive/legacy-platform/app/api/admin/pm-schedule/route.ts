import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError, getPaginationParams } from "@/lib/api-helpers";

const PM_INCLUDE = {
  equipment: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  company: { select: { id: true, name: true } },
} as const;

async function genRef() {
  const last = await prisma.preventiveMaintenance.findFirst({
    orderBy: { createdAt: "desc" },
    select: { ref: true },
  });
  const num = last?.ref ? parseInt(last.ref.replace("PM-", ""), 10) + 1 : 1;
  return `PM-${String(num).padStart(3, "0")}`;
}

export async function GET(req: Request) {
  const r = await requireStaffCapability("pm");
  if ("error" in r) return r.error;

  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") || undefined;
  const equipmentId = sp.get("equipmentId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  const companyId = sp.get("companyId") || undefined;
  const { page, limit, skip } = getPaginationParams(req);

  try {
    const where = {
      ...(status && { status: status as never }),
      ...(equipmentId && { equipmentId }),
      ...(facilityId && { facilityId }),
      ...(companyId && { companyId }),
    };

    const [items, total] = await Promise.all([
      prisma.preventiveMaintenance.findMany({
        where,
        orderBy: [{ dueDate: "asc" }],
        include: PM_INCLUDE,
        skip,
        take: limit,
      }),
      prisma.preventiveMaintenance.count({ where }),
    ]);

    return NextResponse.json({
      data: items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    return apiError("Failed to fetch PM schedule", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireStaffCapability("pm");
  if ("error" in r) return r.error;

  try {
    const body = await req.json();
    const { equipmentId, facilityId, companyId, type, dueDate, assignedTo, status, notes } = body;

    if (!type) return apiError("PM type is required", 400);
    if (!dueDate) return apiError("Due date is required", 400);

    const pm = await prisma.preventiveMaintenance.create({
      data: {
        ref: await genRef(),
        equipmentId: equipmentId || null,
        facilityId: facilityId || null,
        companyId: companyId || null,
        type,
        dueDate: new Date(dueDate),
        assignedTo: assignedTo || null,
        status: status || "SCHEDULED",
        notes: notes || null,
      },
      include: PM_INCLUDE,
    });

    return NextResponse.json(pm, { status: 201 });
  } catch (e) {
    return apiError("Failed to create PM entry", 500, e);
  }
}
