import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { taskUpdateSchema } from "@/lib/validations/fm";
import { publishEvent, CHANNELS } from "@/lib/realtime/events";

type Ctx = { params: Promise<{ id: string }> };

const TASK_INCLUDE = {
  company: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  equipment: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, image: true } },
} as const;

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
    const parsed = taskUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;

    const data: Record<string, unknown> = {};
    if (d.title !== undefined) data.title = d.title;
    if (d.description !== undefined) data.description = d.description || null;
    if (d.type !== undefined) data.type = d.type;
    if (d.priority !== undefined) data.priority = d.priority;
    if (d.companyId !== undefined) data.companyId = d.companyId || null;
    if (d.facilityId !== undefined) data.facilityId = d.facilityId || null;
    if (d.equipmentId !== undefined) data.equipmentId = d.equipmentId || null;
    if (d.dueDate !== undefined) data.dueDate = toDate(d.dueDate);

    // Assignment: assigning an unstarted task moves it to ASSIGNED.
    if (d.assigneeId !== undefined) {
      data.assigneeId = d.assigneeId || null;
      if (d.assigneeId && d.status === undefined) data.status = "ASSIGNED";
    }

    // Status transitions stamp timestamps.
    if (d.status !== undefined) {
      data.status = d.status;
      if (d.status === "IN_PROGRESS") data.startedAt = new Date();
      if (d.status === "COMPLETED") data.completedAt = new Date();
    }

    const task = await prisma.task.update({ where: { id }, data, include: TASK_INCLUDE });

    const event = d.assigneeId !== undefined ? "job:assigned" : "task:updated";
    await publishEvent(CHANNELS.ops, event, {
      id: task.id,
      ref: task.ref,
      status: task.status,
      assigneeId: task.assigneeId,
    });
    return NextResponse.json(task);
  } catch (e) {
    return apiError("Failed to update task", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.task.delete({ where: { id } });
    await publishEvent(CHANNELS.ops, "task:updated", { id, deleted: true });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete task", 500, e);
  }
}
