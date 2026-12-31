import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { facilityUpdateSchema } from "@/lib/validations/fm";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const parsed = facilityUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.type !== undefined) data.type = d.type || null;
    if (d.address !== undefined) data.address = d.address || null;
    if (d.city !== undefined) data.city = d.city || null;
    if (d.latitude !== undefined) data.latitude = d.latitude ?? null;
    if (d.longitude !== undefined) data.longitude = d.longitude ?? null;
    if (d.notes !== undefined) data.notes = d.notes || null;

    const facility = await prisma.facility.update({ where: { id }, data });
    return NextResponse.json(facility);
  } catch (e) {
    return apiError("Failed to update facility", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.facility.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete facility", 500, e);
  }
}
