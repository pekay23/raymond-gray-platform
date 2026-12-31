import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, requireStaffCapability, apiError } from "@/lib/api-helpers";
import { equipmentCreateSchema } from "@/lib/validations/fm";

function toDate(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export async function GET(req: Request) {
  const r = await requireStaffCapability("assets");
  if ("error" in r) return r.error;
  const sp = new URL(req.url).searchParams;
  const companyId = sp.get("companyId") || undefined;
  const facilityId = sp.get("facilityId") || undefined;
  const baseWhere = { ...(companyId && { companyId }), ...(facilityId && { facilityId }) };
  const include = {
    company: { select: { id: true, name: true } },
    facility: { select: { id: true, name: true } },
    _count: { select: { tasks: true } },
  } as const;
  const pageParam = sp.get("page");

  try {
    // Legacy/scoped callers (e.g. company profile) without ?page get the full list.
    if (!pageParam) {
      const equipment = await prisma.equipment.findMany({ where: baseWhere, orderBy: { createdAt: "desc" }, include });
      return NextResponse.json(equipment);
    }

    const page = Math.max(1, parseInt(pageParam, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));
    const q = sp.get("q")?.trim();
    const status = sp.get("status")?.trim();
    const condition = sp.get("condition")?.trim();
    const where = {
      ...baseWhere,
      ...(status && status !== "ALL" ? { status: status as never } : {}),
      ...(condition && condition !== "ALL" ? { condition: { equals: condition, mode: "insensitive" as const } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { assetTag: { contains: q, mode: "insensitive" as const } },
              { category: { contains: q, mode: "insensitive" as const } },
              { company: { is: { name: { contains: q, mode: "insensitive" as const } } } },
              { facility: { is: { name: { contains: q, mode: "insensitive" as const } } } },
            ],
          }
        : {}),
    };

    const [data, total, grouped] = await Promise.all([
      prisma.equipment.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit, include }),
      prisma.equipment.count({ where }),
      prisma.equipment.groupBy({ by: ["status"], where: baseWhere, _count: true }),
    ]);

    const counts = grouped.reduce(
      (acc, g) => {
        acc[g.status] = g._count;
        acc.total += g._count;
        return acc;
      },
      { total: 0 } as Record<string, number>
    );

    return NextResponse.json({ data, total, page, limit, counts });
  } catch (e) {
    return apiError("Failed to fetch equipment", 500, e);
  }
}

export async function POST(req: Request) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const parsed = equipmentCreateSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Validation failed", 400);
    const d = parsed.data;
    const equipment = await prisma.equipment.create({
      data: {
        name: d.name,
        companyId: d.companyId || null,
        facilityId: d.facilityId || null,
        assetTag: d.assetTag || null,
        serial: d.serial || null,
        category: d.category || null,
        status: d.status ?? "OPERATIONAL",
        condition: d.condition || null,
        location: d.location || null,
        installedAt: toDate(d.installedAt),
        warrantyEnd: toDate(d.warrantyEnd),
        notes: d.notes || null,
      },
    });
    return NextResponse.json(equipment, { status: 201 });
  } catch (e) {
    return apiError("Failed to create equipment", 500, e);
  }
}
