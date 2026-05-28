import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";
import { companyCreateSchema } from "@/lib/validations/fm";

function slugify(s: string) {
  return (
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) ||
    "company"
  );
}

export async function GET() {
  const r = await requireRole("STAFF");
  if ("error" in r) return r.error;
  try {
    const companies = await prisma.company.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        industry: true,
        status: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { facilities: true, equipment: true, members: true, tasks: true } },
      },
    });
    return NextResponse.json(companies);
  } catch (e) {
    return apiError("Failed to fetch companies", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = companyCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;

    let slug = slugify(d.name);
    let n = 1;
    while (await prisma.company.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${slugify(d.name)}-${++n}`;
    }

    const company = await prisma.company.create({
      data: {
        name: d.name,
        slug,
        industry: d.industry || null,
        status: d.status ?? "ACTIVE",
        email: d.email || null,
        phone: d.phone || null,
        address: d.address || null,
        notes: d.notes || null,
        logoUrl: d.logoUrl || null,
      },
    });
    return NextResponse.json(company, { status: 201 });
  } catch (e) {
    return apiError("Failed to create company", 500, e);
  }
}
