import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    // 1. Basic Authentication
    // The shared secret should be configured in .env (e.g., IOT_WEBHOOK_SECRET)
    const authHeader = request.headers.get("authorization");
    const IOT_SECRET = process.env.IOT_WEBHOOK_SECRET;

    // Fail closed: if the secret isn't configured, reject everything rather than
    // leaving the endpoint open to anonymous issue creation.
    if (!IOT_SECRET || authHeader !== `Bearer ${IOT_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json();

    // 2. Validate payload structure
    // Expected minimal payload: { sensorId: string, issueType: string, urgency: string, location?: string, details?: string }
    if (!payload.sensorId || !payload.issueType) {
      return NextResponse.json({ error: "Invalid payload: missing sensorId or issueType" }, { status: 400 });
    }

    // 3. Generate a unique reference
    const ref = `IOT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    // 4. Map urgency to priority
    let priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT" = "MEDIUM";
    const urgencyStr = payload.urgency?.toLowerCase() || "medium";
    
    if (urgencyStr === "high") priority = "HIGH";
    if (urgencyStr === "critical") priority = "URGENT";
    if (urgencyStr === "low") priority = "LOW";

    // 5. Look up equipment and related facility/company to auto-associate the task
    let equipmentId = undefined;
    let facilityId = undefined;
    let companyId = undefined;

    if (payload.sensorId) {
      const equipment = await prisma.equipment.findFirst({
        where: {
          OR: [
            { assetTag: payload.sensorId },
            { serial: payload.sensorId }
          ]
        },
        include: { facility: true, company: true }
      });

      if (equipment) {
        equipmentId = equipment.id;
        facilityId = equipment.facilityId || undefined;
        companyId = equipment.companyId || undefined;
      }
    }

    // 6. Create the task with source = IOT_SYSTEM
    const task = await prisma.task.create({
      data: {
        ref,
        title: `Sensor Alert: ${payload.issueType}`,
        description: `Automated alert from sensor ${payload.sensorId}.\nReported Location: ${payload.location || 'Unknown'}\nDetails: ${payload.details || 'N/A'}`,
        type: "REACTIVE",
        priority,
        status: "OPEN",
        source: "IOT_SYSTEM",
        equipmentId,
        facilityId,
        companyId,
      }
    });

    return NextResponse.json({ success: true, taskId: task.id, ref: task.ref });
  } catch (error) {
    console.error("IoT Webhook Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
