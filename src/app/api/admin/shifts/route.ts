import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { shiftCreateSchema } from "@/lib/validations/fm";

const SHIFT_INCLUDE = {
  technician: { select: { id: true, name: true, image: true } },
  facility: { select: { id: true, name: true } },
} as const;

export async function GET(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const sp = new URL(req.url).searchParams;
  const technicianId = sp.get("technicianId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  const from = sp.get("from");
  const to = sp.get("to");
  try {
    const shifts = await prisma.shift.findMany({
      where: {
        ...(technicianId && { technicianId }),
        ...(facilityId && { facilityId }),
        ...((from || to) && {
          startAt: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) },
        }),
      },
      orderBy: { startAt: "asc" },
      include: SHIFT_INCLUDE,
      take: 500,
    });
    return NextResponse.json(shifts);
  } catch (e) {
    return apiError("Failed to fetch shifts", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = shiftCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const startAt = new Date(d.startAt);
    const endAt = new Date(d.endAt);
    if (isNaN(startAt.getTime()) || isNaN(endAt.getTime()) || endAt <= startAt) {
      return apiError("Shift must have a valid start before end", 400);
    }
    const shift = await prisma.shift.create({
      data: {
        technicianId: d.technicianId,
        facilityId: d.facilityId || null,
        title: d.title || null,
        startAt,
        endAt,
        status: d.status ?? "SCHEDULED",
        notes: d.notes || null,
      },
      include: SHIFT_INCLUDE,
    });
    return NextResponse.json(shift, { status: 201 });
  } catch (e) {
    return apiError("Failed to create shift", 500, e);
  }
}
