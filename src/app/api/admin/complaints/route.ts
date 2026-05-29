import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError, getPaginationParams } from "@/lib/api-helpers";

const COMPLAINT_INCLUDE = {
  company: { select: { id: true, name: true } },
  facility: { select: { id: true, name: true } },
  task: { select: { id: true, ref: true, status: true } },
} as const;

async function genRef() {
  const last = await prisma.complaint.findFirst({
    orderBy: { createdAt: "desc" },
    select: { ref: true },
  });
  const num = last?.ref ? parseInt(last.ref.replace("CMP-", ""), 10) + 1 : 1;
  return `CMP-${String(num).padStart(3, "0")}`;
}

export async function GET(req: Request) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") || undefined;
  const priority = sp.get("priority") || undefined;
  const companyId = sp.get("companyId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  const q = sp.get("q") || undefined;
  const { page, limit, skip } = getPaginationParams(req);

  try {
    const where = {
      ...(status && { status: status as never }),
      ...(priority && { priority: priority as never }),
      ...(companyId && { companyId }),
      ...(facilityId && { facilityId }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: "insensitive" as const } },
          { ref: { contains: q, mode: "insensitive" as const } },
          { location: { contains: q, mode: "insensitive" as const } },
          { type: { contains: q, mode: "insensitive" as const } },
          { reporterName: { contains: q, mode: "insensitive" as const } },
        ],
      }),
    };

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        include: COMPLAINT_INCLUDE,
        skip,
        take: limit,
      }),
      prisma.complaint.count({ where }),
    ]);

    return NextResponse.json({
      data: complaints,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    return apiError("Failed to fetch complaints", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireStaffCapability("estate");
  if ("error" in r) return r.error;

  try {
    const body = await req.json();
    const {
      title,
      description,
      location,
      type,
      priority,
      reporterName,
      reporterUnit,
      reporterEmail,
      facilityId,
      companyId,
      aiScore,
      aiAction,
      aiDepartment,
      aiSla,
      photoUrls,
    } = body;

    if (!title) return apiError("Title is required", 400);

    const complaint = await prisma.complaint.create({
      data: {
        ref: await genRef(),
        title,
        description: description || null,
        location: location || null,
        type: type || null,
        priority: priority || "MEDIUM",
        reporterName: reporterName || null,
        reporterUnit: reporterUnit || null,
        reporterEmail: reporterEmail || null,
        facilityId: facilityId || null,
        companyId: companyId || null,
        aiScore: aiScore ?? null,
        aiAction: aiAction || null,
        aiDepartment: aiDepartment || null,
        aiSla: aiSla || null,
        photoUrls: photoUrls || [],
      },
      include: COMPLAINT_INCLUDE,
    });

    return NextResponse.json(complaint, { status: 201 });
  } catch (e) {
    return apiError("Failed to create complaint", 500, e);
  }
}
