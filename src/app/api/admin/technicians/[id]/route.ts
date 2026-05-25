import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";

type Ctx = { params: Promise<{ id: string }> };

/** Update a technician's skill categories, base facility, and legacy specialty. */
export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (typeof body.baseFacilityId !== "undefined") data.baseFacilityId = body.baseFacilityId || null;
    if (typeof body.specialty !== "undefined") data.specialty = body.specialty || null;
    if (Array.isArray(body.skillIds)) {
      data.skills = { set: (body.skillIds as string[]).map((sid) => ({ id: sid })) };
    }
    const tech = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        baseFacilityId: true,
        specialty: true,
        skills: { select: { id: true, name: true, color: true } },
      },
    });
    return NextResponse.json(tech);
  } catch (e) {
    return apiError("Failed to update technician", 500, e);
  }
}
