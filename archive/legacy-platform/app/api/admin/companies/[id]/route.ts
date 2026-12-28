import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { companyUpdateSchema } from "@/lib/validations/fm";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        facilities: {
          orderBy: { name: "asc" },
          include: { _count: { select: { equipment: true, tasks: true } } },
        },
        equipment: { orderBy: { createdAt: "desc" }, take: 200 },
        members: { select: { id: true, name: true, email: true, role: true, status: true } },
        tasks: {
          orderBy: { createdAt: "desc" },
          take: 25,
          include: {
            assignee: { select: { id: true, name: true } },
            facility: { select: { id: true, name: true } },
          },
        },
        _count: { select: { facilities: true, equipment: true, members: true, tasks: true } },
      },
    });
    if (!company) return apiError("Company not found", 404);
    return NextResponse.json(company);
  } catch (e) {
    return apiError("Failed to fetch company", 500, e);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const parsed = companyUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.industry !== undefined) data.industry = d.industry || null;
    if (d.status !== undefined) data.status = d.status;
    if (d.email !== undefined) data.email = d.email || null;
    if (d.phone !== undefined) data.phone = d.phone || null;
    if (d.address !== undefined) data.address = d.address || null;
    if (d.notes !== undefined) data.notes = d.notes || null;
    if (d.logoUrl !== undefined) data.logoUrl = d.logoUrl || null;

    const company = await prisma.company.update({ where: { id }, data });
    return NextResponse.json(company);
  } catch (e) {
    return apiError("Failed to update company", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.company.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete company", 500, e);
  }
}
