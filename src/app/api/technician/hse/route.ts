import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { checklist, notes } = body;

  if (!checklist || typeof checklist !== "object") {
    return NextResponse.json({ error: "Invalid checklist data" }, { status: 400 });
  }

  // Confirmation notification for the technician
  await prisma.notification.create({
    data: {
      userId: session.user.id,
      type: "CONFIRMATION",
      title: "HSE Checklist Submitted",
      message: `Your safety checklist has been recorded.${
        notes ? ` Notes: ${notes.slice(0, 200)}` : ""
      }`,
      link: "/technician/hse",
    },
  });

  // Notify all admins for visibility
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });
  for (const admin of admins) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        type: "SYSTEM",
        title: "HSE Checklist Submitted",
        message: `${session.user.name || "Technician"} completed HSE safety checklist.${
          notes ? ` Notes: ${notes.slice(0, 200)}` : ""
        }`,
        link: "/admin/technician-monitor",
      },
    });
  }

  return NextResponse.json({ success: true });
}
