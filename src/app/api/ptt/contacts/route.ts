import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

/** Callable PTT contacts: approved staff/admin/technicians, excluding self + clients. */
export async function GET() {
  const r = await requireAuth();
  if ("error" in r) return r.error;

  const contacts = await prisma.user.findMany({
    where: {
      id: { not: r.session.user.id },
      status: "APPROVED",
      role: { in: ["ADMIN", "STAFF", "TECHNICIAN"] },
    },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(contacts);
}
