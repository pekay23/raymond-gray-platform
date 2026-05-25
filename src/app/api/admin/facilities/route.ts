import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { facilityCreateSchema } from "@/lib/validations/fm";

export async function GET(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const companyId = new URL(req.url).searchParams.get("companyId") || undefined;
  try {
    const facilities = await prisma.facility.findMany({
      where: companyId ? { companyId } : undefined,
      orderBy: { name: "asc" },
      include: {
        company: { select: { id: true, name: true } },
        _count: { select: { equipment: true, tasks: true, stationedTechs: true } },
      },
    });
    return NextResponse.json(facilities);
  } catch (e) {
    return apiError("Failed to fetch facilities", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = facilityCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const facility = await prisma.facility.create({
      data: {
        companyId: d.companyId,
        name: d.name,
        type: d.type || null,
        address: d.address || null,
        city: d.city || null,
        latitude: d.latitude ?? null,
        longitude: d.longitude ?? null,
        notes: d.notes || null,
      },
    });
    return NextResponse.json(facility, { status: 201 });
  } catch (e) {
    return apiError("Failed to create facility", 500, e);
  }
}
