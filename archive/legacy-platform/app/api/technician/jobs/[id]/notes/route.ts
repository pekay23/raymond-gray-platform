import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const jobId = parseInt(id);
  if (isNaN(jobId)) {
    return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
  }

  const job = await prisma.inquiry.findUnique({
    where: { id: jobId },
    select: { technicianId: true },
  });

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  if (job.technicianId !== session.user.id) {
    return NextResponse.json({ error: "Not your job" }, { status: 403 });
  }

  const body = await req.json();
  const notes = typeof body.notes === "string" ? body.notes.slice(0, 2000) : "";

  await prisma.inquiry.update({
    where: { id: jobId },
    data: { notes },
  });

  return NextResponse.json({ success: true });
}
