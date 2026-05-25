import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { equipmentCreateSchema } from "@/lib/validations/fm";

function toDate(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export async function GET(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const sp = new URL(req.url).searchParams;
  const companyId = sp.get("companyId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  try {
    const equipment = await prisma.equipment.findMany({
      where: { ...(companyId && { companyId }), ...(facilityId && { facilityId }) },
      orderBy: { createdAt: "desc" },
      include: {
        company: { select: { id: true, name: true } },
        facility: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
    });
    return NextResponse.json(equipment);
  } catch (e) {
    return apiError("Failed to fetch equipment", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = equipmentCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const equipment = await prisma.equipment.create({
      data: {
        name: d.name,
        companyId: d.companyId || null,
        facilityId: d.facilityId || null,
        assetTag: d.assetTag || null,
        serial: d.serial || null,
        category: d.category || null,
        status: d.status ?? "OPERATIONAL",
        condition: d.condition || null,
        location: d.location || null,
        installedAt: toDate(d.installedAt),
        warrantyEnd: toDate(d.warrantyEnd),
        notes: d.notes || null,
      },
    });
    return NextResponse.json(equipment, { status: 201 });
  } catch (e) {
    return apiError("Failed to create equipment", 500, e);
  }
}
