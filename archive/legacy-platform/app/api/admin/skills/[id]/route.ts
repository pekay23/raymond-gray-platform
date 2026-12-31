import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { skillUpdateSchema } from "@/lib/validations/fm";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    const parsed = skillUpdateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.color !== undefined) data.color = d.color || null;
    if (d.description !== undefined) data.description = d.description || null;
    const skill = await prisma.skill.update({ where: { id }, data });
    return NextResponse.json(skill);
  } catch (e) {
    return apiError("Failed to update category", 500, e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  const { id } = await params;
  try {
    await prisma.skill.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return apiError("Failed to delete category", 500, e);
  }
}
