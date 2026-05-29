import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";
import { propertyIdFromRequest } from "@/lib/property-filter";
import { Prisma } from "@/generated/prisma";

const WO_INCLUDE = {
  facility: { select: { id: true, name: true } },
  company: { select: { id: true, name: true } },
  equipment: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, displayId: true } },
  _count: { select: { complaints: true } },
} as const;

async function genRef() {
  const last = await prisma.task.findFirst({ orderBy: { createdAt: "desc" }, select: { ref: true } });
  const num = last?.ref ? (parseInt(last.ref.replace(/\D/g, ""), 10) || 0) + 1 : 1;
  return `WO-${String(num).padStart(3, "0")}`;
}

export async function GET(req: Request) {
  const r = await requireStaffCapability("work-orders");
  if ("error" in r) return r.error;

  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") || undefined;
  const priority = sp.get("priority") || undefined;
  const q = sp.get("q")?.trim();
  const propertyId = propertyIdFromRequest(req);
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));

  try {
    const where: Prisma.TaskWhereInput = {
      ...(status && status !== "ALL" ? { status: status as Prisma.TaskWhereInput["status"] } : {}),
      ...(priority && priority !== "ALL" ? { priority: priority as Prisma.TaskWhereInput["priority"] } : {}),
      ...(propertyId ? { facilityId: propertyId } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { ref: { contains: q, mode: "insensitive" } },
              { equipment: { is: { name: { contains: q, mode: "insensitive" } } } },
              { facility: { is: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    };

    const scopeWhere = propertyId ? { facilityId: propertyId } : {};
    const [data, total, grouped] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        include: WO_INCLUDE,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.task.count({ where }),
      prisma.task.groupBy({ by: ["status"], where: scopeWhere, _count: true }),
    ]);

    const counts = grouped.reduce(
      (acc, g) => {
        acc[g.status] = g._count;
        acc.total += g._count;
        return acc;
      },
      { total: 0 } as Record<string, number>
    );

    return NextResponse.json({ data, total, page, limit, counts });
  } catch (e) {
    return apiError("Failed to fetch work orders", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireStaffCapability("work-orders");
  if ("error" in r) return r.error;

  try {
    const body = await req.json();
    const { title, description, priority, type, companyId, facilityId, equipmentId, assigneeId, dueDate } = body;
    if (!title) return apiError("Title is required", 400);

    const task = await prisma.task.create({
      data: {
        ref: await genRef(),
        title,
        description: description || null,
        priority: (priority || "MEDIUM") as Prisma.TaskCreateInput["priority"],
        type: (type || "REACTIVE") as Prisma.TaskCreateInput["type"],
        status: assigneeId ? "ASSIGNED" : "OPEN",
        companyId: companyId || null,
        facilityId: facilityId || null,
        equipmentId: equipmentId || null,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        createdById: r.session.user.id,
      },
      include: WO_INCLUDE,
    });

    return NextResponse.json(task, { status: 201 });
  } catch (e) {
    return apiError("Failed to create work order", 500, e);
  }
}

export async function PATCH(req: Request) {
  const r = await requireStaffCapability("work-orders");
  if ("error" in r) return r.error;

  try {
    const body = await req.json();
    const { id, status, assigneeId, priority } = body;
    if (!id) return apiError("Work order id is required", 400);

    const data: Prisma.TaskUpdateInput = {};
    if (status) {
      data.status = status as Prisma.TaskUpdateInput["status"];
      if (status === "COMPLETED") data.completedAt = new Date();
      if (status === "IN_PROGRESS") data.startedAt = new Date();
    }
    if (priority) data.priority = priority as Prisma.TaskUpdateInput["priority"];
    if (assigneeId !== undefined) {
      data.assignee = assigneeId ? { connect: { id: assigneeId } } : { disconnect: true };
      if (assigneeId && !status) data.status = "ASSIGNED";
    }

    const task = await prisma.task.update({ where: { id }, data, include: WO_INCLUDE });
    return NextResponse.json(task);
  } catch (e) {
    return apiError("Failed to update work order", 500, e);
  }
}
