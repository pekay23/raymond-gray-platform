import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";

/**
 * PM tasks assigned to the signed-in technician.
 * PM.assignedTo stores the technician's display name (set via the admin PM modal).
 */
const PM_INCLUDE = {
  equipment: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
} as const;

export async function GET() {
  const r = await requireRole("TECHNICIAN");
  if ("error" in r) return r.error;
  const name = r.session.user.name;
  if (!name) return NextResponse.json({ data: [] });

  try {
    const data = await prisma.preventiveMaintenance.findMany({
      where: { assignedTo: name, status: { notIn: ["CANCELLED"] } },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
      include: PM_INCLUDE,
    });
    return NextResponse.json({ data });
  } catch (e) {
    return apiError("Failed to fetch PM tasks", 500, e);
  }
}

export async function PATCH(req: Request) {
  const r = await requireRole("TECHNICIAN");
  if ("error" in r) return r.error;
  const name = r.session.user.name;

  try {
    const { id, status, notes } = await req.json();
    if (!id) return apiError("PM id is required", 400);

    // Only allow updating a PM assigned to this technician.
    const pm = await prisma.preventiveMaintenance.findUnique({ where: { id }, select: { assignedTo: true, equipmentId: true } });
    if (!pm || pm.assignedTo !== name) return apiError("Not found", 404);

    const updated = await prisma.preventiveMaintenance.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes: notes || null } : {}),
        ...(status === "DONE" ? { completedAt: new Date() } : {}),
      },
      include: PM_INCLUDE,
    });

    if (status === "DONE" && pm.equipmentId) {
      await prisma.equipment.update({ where: { id: pm.equipmentId }, data: { lastPmDate: new Date() } }).catch(() => {});
    }

    return NextResponse.json(updated);
  } catch (e) {
    return apiError("Failed to update PM task", 500, e);
  }
}
