import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";
import { Prisma } from "@/generated/prisma";

/**
 * Dispatch board data: approved technicians with their skills, current on-site
 * presence (open check-in), and open work-order load — for assigning the right
 * tech to a job. SUPER_ADMIN never appears (technicians only here anyway).
 */
export async function GET(req: Request) {
  const r = await requireStaffCapability("dispatch");
  if ("error" in r) return r.error;

  const sp = new URL(req.url).searchParams;
  const skillId = sp.get("skillId") || undefined;
  const onSiteOnly = sp.get("onSite") === "1";

  try {
    const where: Prisma.UserWhereInput = {
      role: "TECHNICIAN",
      status: "APPROVED",
      ...(skillId ? { skills: { some: { id: skillId } } } : {}),
    };

    const techs = await prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
      select: {
        id: true,
        displayId: true,
        name: true,
        image: true,
        specialty: true,
        skills: { select: { id: true, name: true, color: true } },
        baseFacility: { select: { id: true, name: true } },
        checkIns: {
          where: { checkOutAt: null },
          orderBy: { checkInAt: "desc" },
          take: 1,
          select: { facility: { select: { id: true, name: true } }, checkInAt: true, manualOverride: true },
        },
      },
    });

    // Open work-order load per technician
    const loads = await prisma.task.groupBy({
      by: ["assigneeId"],
      where: { assigneeId: { in: techs.map((t) => t.id) }, status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS"] } },
      _count: true,
    });
    const loadBy = new Map(loads.map((l) => [l.assigneeId, l._count]));

    let data = techs.map((t) => {
      const ci = t.checkIns[0];
      return {
        id: t.id,
        displayId: t.displayId,
        name: t.name,
        image: t.image,
        specialty: t.specialty,
        skills: t.skills,
        baseFacility: t.baseFacility,
        onSite: Boolean(ci),
        onSiteFacility: ci?.facility ?? null,
        checkInAt: ci?.checkInAt ?? null,
        unverified: ci?.manualOverride ?? false,
        openJobs: loadBy.get(t.id) ?? 0,
      };
    });

    if (onSiteOnly) data = data.filter((t) => t.onSite);

    const skills = await prisma.skill.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

    return NextResponse.json({ data, skills });
  } catch (e) {
    return apiError("Failed to load dispatch board", 500, e);
  }
}

/** POST — assign a technician to a work order (Task). */
export async function POST(req: Request) {
  const r = await requireStaffCapability("dispatch");
  if ("error" in r) return r.error;

  try {
    const { taskId, technicianId } = await req.json();
    if (!taskId || !technicianId) return apiError("taskId and technicianId are required", 400);

    const task = await prisma.task.update({
      where: { id: taskId },
      data: { assigneeId: technicianId, status: "ASSIGNED" },
      select: { id: true, ref: true, assigneeId: true, status: true },
    });
    return NextResponse.json({ success: true, task });
  } catch (e) {
    return apiError("Failed to assign technician", 500, e);
  }
}

/** GET helper sibling: unassigned open work orders for the assign picker. */
export async function PUT(req: Request) {
  const r = await requireStaffCapability("dispatch");
  if ("error" in r) return r.error;
  try {
    const { propertyId } = await req.json().catch(() => ({}));
    const tasks = await prisma.task.findMany({
      where: { assigneeId: null, status: { in: ["OPEN"] }, ...(propertyId ? { facilityId: propertyId } : {}) },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: 50,
      select: { id: true, ref: true, title: true, priority: true, facility: { select: { name: true } } },
    });
    return NextResponse.json({ tasks });
  } catch (e) {
    return apiError("Failed to load open work orders", 500, e);
  }
}
