import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";

const COMPLAINT_INCLUDE = {
  company: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  task: { select: { id: true, ref: true, status: true } },
} as const;

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    const body = await req.json();
    const {
      title,
      description,
      location,
      type,
      priority,
      status,
      reporterName,
      reporterUnit,
      reporterEmail,
      facilityId,
      companyId,
      supervisorNotes,
      aiScore,
      aiAction,
      aiDepartment,
      aiSla,
    } = body;

    const complaint = await prisma.complaint.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(location !== undefined && { location }),
        ...(type !== undefined && { type }),
        ...(priority !== undefined && { priority }),
        ...(status !== undefined && { status }),
        ...(reporterName !== undefined && { reporterName }),
        ...(reporterUnit !== undefined && { reporterUnit }),
        ...(reporterEmail !== undefined && { reporterEmail }),
        ...(facilityId !== undefined && { facilityId: facilityId || null }),
        ...(companyId !== undefined && { companyId: companyId || null }),
        ...(supervisorNotes !== undefined && { supervisorNotes }),
        ...(aiScore !== undefined && { aiScore }),
        ...(aiAction !== undefined && { aiAction }),
        ...(aiDepartment !== undefined && { aiDepartment }),
        ...(aiSla !== undefined && { aiSla }),
      },
      include: COMPLAINT_INCLUDE,
    });

    return NextResponse.json(complaint);
  } catch (e) {
    return apiError("Failed to update complaint", 500, e);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    await prisma.complaint.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete complaint", 500, e);
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  const { id } = await params;

  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: COMPLAINT_INCLUDE,
    });
    if (!complaint) return apiError("Complaint not found", 404);
    return NextResponse.json(complaint);
  } catch (e) {
    return apiError("Failed to fetch complaint", 500, e);
  }
}
