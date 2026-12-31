import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, apiError } from "@/lib/api-helpers";

async function genRef() {
  const last = await prisma.complaint.findFirst({
    orderBy: { createdAt: "desc" },
    select: { ref: true },
  });
  const num = last?.ref ? parseInt(last.ref.replace("CMP-", ""), 10) + 1 : 1;
  return `CMP-${String(num).padStart(3, "0")}`;
}

export async function POST(req: Request) {
  const r = await requireAuth();
  if ("error" in r) return r.error;
  const session = r.session;

  try {
    const body = await req.json();
    const {
      title,
      description,
      location,
      reporterUnit,
      photoUrls,
    } = body;

    if (!title || !description) {
      return apiError("Title and description are required", 400);
    }

    // Auto-classify using the AI service endpoint
    // We'll call our own API internally for the client
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    let aiResult = null;
    
    try {
      const aiRes = await fetch(`${baseUrl}/api/admin/ai/classify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, location }),
      });
      if (aiRes.ok) {
        aiResult = await aiRes.json();
      }
    } catch (e) {
      console.warn("AI Classification failed during client submission", e);
    }

    // Find user's company
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { companyId: true, name: true },
    });

    const complaint = await prisma.complaint.create({
      data: {
        ref: await genRef(),
        title,
        description,
        location: location || null,
        reporterName: user?.name || session.user.name || null,
        reporterEmail: session.user.email,
        reporterUnit: reporterUnit || null,
        companyId: user?.companyId || null,
        type: aiResult?.type || null,
        priority: aiResult?.priority || "MEDIUM",
        aiScore: aiResult?.score ?? null,
        aiAction: aiResult?.action || null,
        aiDepartment: aiResult?.department || null,
        aiSla: aiResult?.sla || null,
        photoUrls: photoUrls || [],
      },
    });

    return NextResponse.json(complaint, { status: 201 });
  } catch (e) {
    return apiError("Failed to submit complaint", 500, e);
  }
}
