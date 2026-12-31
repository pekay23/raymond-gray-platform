import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CHANNELS, publishEvent } from "@/lib/realtime/events";

const technicianTaskStatusSchema = z.object({
  status: z.enum(["ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED"]),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "TECHNICIAN" || session.user.status !== "APPROVED") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const parsed = technicianTaskStatusSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const task = await prisma.task.findUnique({
      where: { id },
      select: { id: true, assigneeId: true, status: true },
    });

    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
    if (task.assigneeId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You are not assigned to this task." }, { status: 403 });
    }
    if (["COMPLETED", "CANCELLED"].includes(task.status)) {
      return NextResponse.json({ error: "Task is already closed." }, { status: 400 });
    }

    const now = new Date();
    const status = parsed.data.status;

    const updateResult = await prisma.task.updateMany({
      where: { id, assigneeId: session.user.id },
      data: {
        status,
        startedAt: status === "IN_PROGRESS" && task.status !== "IN_PROGRESS" ? now : undefined,
        completedAt: status === "COMPLETED" ? now : undefined,
      },
    });

    if (updateResult.count !== 1) {
      return NextResponse.json({ error: "Task state changed. Please refresh and try again." }, { status: 409 });
    }

    await publishEvent(CHANNELS.ops, "task:updated", { id, status });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Technician Task Status]", error);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}
