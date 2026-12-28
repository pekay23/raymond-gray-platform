import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { equipmentUpdateSchema } from "@/lib/validations/fm";

type Ctx = { params: Promise<{ id: string }> };

function toDate(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const parsed = equipmentUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.companyId !== undefined) data.companyId = d.companyId || null;
    if (d.facilityId !== undefined) data.facilityId = d.facilityId || null;
    if (d.assetTag !== undefined) data.assetTag = d.assetTag || null;
    if (d.serial !== undefined) data.serial = d.serial || null;
    if (d.category !== undefined) data.category = d.category || null;
    if (d.status !== undefined) data.status = d.status;
    if (d.condition !== undefined) data.condition = d.condition || null;
    if (d.location !== undefined) data.location = d.location || null;
    if (d.installedAt !== undefined) data.installedAt = toDate(d.installedAt);
    if (d.warrantyEnd !== undefined) data.warrantyEnd = toDate(d.warrantyEnd);
    if (d.notes !== undefined) data.notes = d.notes || null;

    const equipment = await prisma.equipment.update({ where: { id }, data });
    return NextResponse.json(equipment);
  } catch (e) {
    return apiError("Failed to update equipment", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.equipment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete equipment", 500, e);
  }
}
