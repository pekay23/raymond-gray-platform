import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSLAStatus, generateSLANotificationContent } from "@/lib/sla";

export async function GET(request: Request) {
  try {
    // 1. Verify cron secret if provided in headers (standard for Vercel Cron)
    const authHeader = request.headers.get("authorization");
    if (
      process.env.CRON_SECRET &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Fetch all active tasks
    const activeTasks = await prisma.task.findMany({
      where: {
        status: {
          in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"],
        },
      },
    });

    // Fetch managers (ADMINs) for escalation
    const admins = await prisma.user.findMany({
      where: {
        role: "ADMIN",
      },
      select: { id: true },
    });

    let notificationsCreated = 0;
    let tasksUpdated = 0;

    // 3. Process each task
    for (const task of activeTasks) {
      const currentSlaStatus = getSLAStatus(
        task.createdAt,
        task.priority,
        task.status,
        task.completedAt
      );

      // If the SLA status has changed to a warning state (AT_RISK or BREACHED)
      if (
        currentSlaStatus !== task.slaStatus &&
        (currentSlaStatus === "AT_RISK" || currentSlaStatus === "BREACHED")
      ) {
        const notificationContent = generateSLANotificationContent(
          currentSlaStatus,
          task.ref,
          task.title
        );

        if (notificationContent) {
          // Send notification to the assignee (technicians see work at /technician/jobs)
          if (task.assigneeId) {
            await prisma.notification.create({
              data: {
                userId: task.assigneeId,
                type: "SYSTEM",
                title: notificationContent.title,
                message: notificationContent.message,
                link: `/technician/jobs`,
              },
            });
            notificationsCreated++;
          }

          // Escalate to all ADMINs (admins see work orders at /admin/tasks)
          for (const admin of admins) {
            if (admin.id === task.assigneeId) continue; // Don't notify the assignee twice
            await prisma.notification.create({
              data: {
                userId: admin.id,
                type: "SYSTEM",
                title: `[ESCALATION] ${notificationContent.title}`,
                message: `Task ${task.ref} requires attention. ${notificationContent.message}`,
                link: `/admin/tasks`,
              },
            });
            notificationsCreated++;
          }

          // Update the task's stored SLA status so we don't notify again for this state
          await prisma.task.update({
            where: { id: task.id },
            data: {
              slaStatus: currentSlaStatus,
              lastSlaNotificationAt: new Date(),
            },
          });
          tasksUpdated++;
        }
      } else if (currentSlaStatus !== task.slaStatus) {
        // If it changed to something else (e.g. COMPLETED), just update the status
        await prisma.task.update({
          where: { id: task.id },
          data: {
            slaStatus: currentSlaStatus,
          },
        });
        tasksUpdated++;
      }
    }

    return NextResponse.json({
      success: true,
      processed: activeTasks.length,
      tasksUpdated,
      notificationsCreated,
    });
  } catch (error) {
    console.error("Error running SLA monitor:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
