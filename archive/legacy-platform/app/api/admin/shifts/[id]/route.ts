import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { shiftUpdateSchema } from "@/lib/validations/fm";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const parsed = shiftUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.technicianId !== undefined) data.technicianId = d.technicianId;
    if (d.facilityId !== undefined) data.facilityId = d.facilityId || null;
    if (d.title !== undefined) data.title = d.title || null;
    if (d.status !== undefined) data.status = d.status;
    if (d.notes !== undefined) data.notes = d.notes || null;
    if (d.startAt !== undefined) {
      const s = new Date(d.startAt);
      if (!isNaN(s.getTime())) data.startAt = s;
    }
    if (d.endAt !== undefined) {
      const e = new Date(d.endAt);
      if (!isNaN(e.getTime())) data.endAt = e;
    }
    const shift = await prisma.shift.update({
      where: { id },
      data,
      include: {
        technician: { select: { id: true, name: true, image: true } },
        facility: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json(shift);
  } catch (e) {
    return apiError("Failed to update shift", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.shift.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete shift", 500, e);
  }
}
