import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { jobCodeSchema } from "@/lib/validations/inquiries";

export async function POST(req: Request) {
  const session = await auth();

  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "TECHNICIAN" || session.user.status !== "APPROVED") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`complete-job:${ip}`, { max: 10 });
  if (!success) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = jobCodeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { jobId, code } = result.data;

    const job = await prisma.inquiry.findUnique({
      where: { id: jobId },
      select: { id: true, technicianId: true, status: true, endCode: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.technicianId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You are not assigned to this job." }, { status: 403 });
    }

    if (job.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Job cannot be completed in its current state." }, { status: 400 });
    }

    if (job.endCode !== code) {
      return NextResponse.json({ error: "Invalid Completion Code" }, { status: 400 });
    }

    const updateResult = await prisma.inquiry.updateMany({
      where: { id: jobId, technicianId: session.user.id, status: "IN_PROGRESS" },
      data: {
        status: "RESOLVED",
        completedAt: new Date(),
        endCode: null, // Clear code after use
      }
    });
    if (updateResult.count !== 1) {
      return NextResponse.json({ error: "Job state changed. Please refresh and try again." }, { status: 409 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Complete Job]", error);
    return NextResponse.json({ error: "Failed to complete job" }, { status: 500 });
  }
}
