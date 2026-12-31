import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { skillCreateSchema } from "@/lib/validations/fm";

export async function GET() {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { users: true } } },
    });
    return NextResponse.json(skills);
  } catch (e) {
    return apiError("Failed to fetch categories", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = skillCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const existing = await prisma.skill.findUnique({ where: { name: d.name }, select: { id: true } });
    if (existing) return apiError("A category with this name already exists", 409);
    const skill = await prisma.skill.create({
      data: { name: d.name, color: d.color || null, description: d.description || null },
    });
    return NextResponse.json(skill, { status: 201 });
  } catch (e) {
    return apiError("Failed to create category", 500, e);
  }
}
