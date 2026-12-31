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
  const { success } = rateLimit(`start-job:${ip}`, { max: 10 });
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
      select: { id: true, technicianId: true, status: true, startCode: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.technicianId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You are not assigned to this job." }, { status: 403 });
    }

    if (job.status !== "ASSIGNED") {
      return NextResponse.json({ error: "Job cannot be started in its current state." }, { status: 400 });
    }

    if (job.startCode !== code) {
      return NextResponse.json({ error: "Invalid Code" }, { status: 400 });
    }

    const updateResult = await prisma.inquiry.updateMany({
      where: { id: jobId, technicianId: session.user.id, status: "ASSIGNED" },
      data: {
        status: "IN_PROGRESS",
        startedAt: new Date(),
        startCode: null, // Clear code after use
      }
    });
    if (updateResult.count !== 1) {
      return NextResponse.json({ error: "Job state changed. Please refresh and try again." }, { status: 409 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Start Job]", error);
    return NextResponse.json({ error: "Failed to start job" }, { status: 500 });
  }
}
