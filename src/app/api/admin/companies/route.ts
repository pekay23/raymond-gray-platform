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

export async function GET(req: Request) {
  const r = await requireRole("STAFF");
  if ("error" in r) return r.error;
  const sp = new URL(req.url).searchParams;
  const select = {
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
  } as const;
  const pageParam = sp.get("page");

  try {
    // Legacy/dropdown callers without ?page get the full list.
    if (!pageParam) {
      const companies = await prisma.company.findMany({ orderBy: { name: "asc" }, select });
      return NextResponse.json(companies);
    }

    const page = Math.max(1, parseInt(pageParam, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));
    const q = sp.get("q")?.trim();
    const status = sp.get("status")?.trim();
    const where = {
      ...(status && status !== "ALL" ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { industry: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total, activeCount, facilities, equipment] = await Promise.all([
      prisma.company.findMany({ where, orderBy: { name: "asc" }, skip: (page - 1) * limit, take: limit, select }),
      prisma.company.count({ where }),
      prisma.company.count({ where: { status: "ACTIVE" } }),
      prisma.facility.count(),
      prisma.equipment.count(),
    ]);

    const companiesTotal = await prisma.company.count();
    return NextResponse.json({
      data,
      total,
      page,
      limit,
      counts: { companies: companiesTotal, active: activeCount, facilities, equipment },
    });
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
