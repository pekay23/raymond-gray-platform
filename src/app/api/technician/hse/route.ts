import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { checklist, notes, completedAt } = body;

  if (!checklist || typeof checklist !== "object") {
    return NextResponse.json({ error: "Invalid checklist data" }, { status: 400 });
  }

  // Store as a notification record for admin visibility
  await prisma.notification.create({
    data: {
      userId: session.user.id,
      type: "SYSTEM",
      title: "HSE Checklist Submitted",
      message: `${session.user.name || "Technician"} completed HSE safety checklist. ${
        notes ? `Notes: ${notes.slice(0, 200)}` : "No additional notes."
      }`,
      link: "/admin/technician-monitor",
    },
  });

  return NextResponse.json({ success: true });
}
