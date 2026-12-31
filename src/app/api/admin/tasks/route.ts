import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { taskCreateSchema } from "@/lib/validations/fm";
import { publishEvent, CHANNELS } from "@/lib/realtime/events";

const TASK_INCLUDE = {
  company: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  equipment: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, image: true } },
  invoice: { select: { id: true, invoiceNo: true, status: true } },
} as const;

function toDate(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

async function genRef() {
  for (let i = 0; i < 6; i++) {
    const ref = `TSK-${randomBytes(2).toString("hex").toUpperCase()}`;
    if (!(await prisma.task.findUnique({ where: { ref }, select: { id: true } }))) return ref;
  }
  return `TSK-${Date.now().toString(36).toUpperCase()}`;
}

export async function GET(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") || undefined;
  const assigneeId = sp.get("assigneeId") || undefined;
  const companyId = sp.get("companyId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  try {
    const tasks = await prisma.task.findMany({
      where: {
        ...(status && { status: status as never }),
        ...(assigneeId && { assigneeId }),
        ...(companyId && { companyId }),
        ...(facilityId && { facilityId }),
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: TASK_INCLUDE,
      take: 300,
    });
    return NextResponse.json(tasks);
  } catch (e) {
    return apiError("Failed to fetch tasks", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = taskCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const status = d.status ?? (d.assigneeId ? "ASSIGNED" : "OPEN");
    const task = await prisma.task.create({
      data: {
        ref: await genRef(),
        title: d.title,
        description: d.description || null,
        type: d.type ?? "REACTIVE",
        priority: d.priority ?? "MEDIUM",
        status,
        companyId: d.companyId || null,
        facilityId: d.facilityId || null,
        equipmentId: d.equipmentId || null,
        assigneeId: d.assigneeId || null,
        createdById: r.session.user.id,
        dueDate: toDate(d.dueDate),
      },
      include: TASK_INCLUDE,
    });
    await publishEvent(CHANNELS.ops, "task:created", { id: task.id, ref: task.ref, status: task.status });
    return NextResponse.json(task, { status: 201 });
  } catch (e) {
    return apiError("Failed to create task", 500, e);
  }
}
