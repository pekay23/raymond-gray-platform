import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

const PM_INCLUDE = {
  equipment: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  company: { select: { id: true, name: true } },
} as const;

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("pm");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    const body = await req.json();
    const { equipmentId, facilityId, companyId, type, dueDate, assignedTo, status, notes, completedAt } = body;

    const updateData: Record<string, unknown> = {};
    if (equipmentId !== undefined) updateData.equipmentId = equipmentId || null;
    if (facilityId !== undefined) updateData.facilityId = facilityId || null;
    if (companyId !== undefined) updateData.companyId = companyId || null;
    if (type !== undefined) updateData.type = type;
    if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo || null;
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes || null;
    if (completedAt !== undefined) updateData.completedAt = completedAt ? new Date(completedAt) : null;

    // When marking as DONE, auto-set completedAt and update equipment lastPmDate
    if (status === "DONE" && !completedAt) {
      updateData.completedAt = new Date();
    }

    const pm = await prisma.preventiveMaintenance.update({
      where: { id },
      data: updateData,
      include: PM_INCLUDE,
    });

    // If completed, update the linked equipment's lastPmDate
    if (status === "DONE" && pm.equipmentId) {
      await prisma.equipment.update({
        where: { id: pm.equipmentId },
        data: { lastPmDate: new Date() },
      }).catch(() => {}); // Non-critical
    }

    return NextResponse.json(pm);
  } catch (e) {
    return apiError("Failed to update PM entry", 500, e);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("pm");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    await prisma.preventiveMaintenance.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete PM entry", 500, e);
  }
}
