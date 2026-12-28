import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

/**
 * Raise a Work Order (Task) from an existing Complaint.
 * Links the newly created Task back to the Complaint.
 */
async function genTaskRef() {
  for (let i = 0; i < 6; i++) {
    const ref = `TSK-${randomBytes(2).toString("hex").toUpperCase()}`;
    if (!(await prisma.task.findUnique({ where: { ref }, select: { id: true } }))) return ref;
  }
  return `TSK-${Date.now().toString(36).toUpperCase()}`;
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("work-orders");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        facility: { select: { id: true, name: true, companyId: true } },
      },
    });

    if (!complaint) return apiError("Complaint not found", 404);
    if (complaint.taskId) return apiError("Work order already raised for this complaint", 400);

    // Map complaint priority to task priority
    const priorityMap: Record<string, string> = {
      LOW: "LOW",
      MEDIUM: "MEDIUM",
      HIGH: "HIGH",
      CRITICAL: "URGENT",
    };

    // Create the Task
    const task = await prisma.task.create({
      data: {
        ref: await genTaskRef(),
        title: `[${complaint.ref}] ${complaint.title}`,
        description: complaint.description || `Work order raised from complaint ${complaint.ref}.\nLocation: ${complaint.location || "N/A"}\nType: ${complaint.type || "General"}`,
        type: "REACTIVE",
        priority: (priorityMap[complaint.priority] || "MEDIUM") as never,
        status: "OPEN",
        companyId: complaint.companyId || complaint.facility?.companyId || null,
        facilityId: complaint.facilityId || null,
        createdById: r.session.user.id,
      },
    });

    // Link the task back to the complaint and mark as in progress
    await prisma.complaint.update({
      where: { id },
      data: {
        taskId: task.id,
        status: complaint.status === "OPEN" ? "IN_PROGRESS" : complaint.status,
      },
    });

    return NextResponse.json(
      { success: true, task: { id: task.id, ref: task.ref } },
      { status: 201 }
    );
  } catch (e) {
    return apiError("Failed to raise work order", 500, e);
  }
}
