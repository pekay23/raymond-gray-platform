import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();

  // Optionally ensure it's a client verifying. For now, any logged in user or CLIENT.
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { staffId } = await req.json();

    if (!staffId || typeof staffId !== "string") {
      return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
    }

    const code = staffId.trim();

    // The verifiable "Staff ID" is the auto-generated displayId (e.g. RGUS-00001).
    // We match on displayId first, falling back to the raw cuid so any QR codes
    // already issued against the database id keep working.
    const staff = await prisma.user.findFirst({
      where: { OR: [{ displayId: code.toUpperCase() }, { id: code }] },
      select: {
        id: true,
        displayId: true,
        name: true,
        role: true,
        status: true,
        specialty: true,
        image: true,
        staffDepartment: true,
      },
    });

    // SUPER_ADMIN is invisible to the whole system — treat as not found.
    if (!staff || staff.role === "SUPER_ADMIN") {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    if (staff.status !== "APPROVED") {
      return NextResponse.json({ error: "Staff account is not active" }, { status: 403 });
    }

    if (staff.role !== "TECHNICIAN" && staff.role !== "STAFF" && staff.role !== "ADMIN") {
      return NextResponse.json({ error: "User is not a valid staff member" }, { status: 403 });
    }

    // TODO: In Phase 3, we can check if this staff member is actively assigned to the client's site/task.
    // For now, returning verified status with basic info.
    return NextResponse.json({
      verified: true,
      staff: {
        staffId: staff.displayId || staff.id,
        name: staff.name,
        role: staff.role,
        department: staff.staffDepartment || "Operations",
        position: staff.specialty || staff.role,
      }
    });

  } catch (error) {
    console.error("[Verify Staff API]", error);
    return NextResponse.json({ error: "Failed to verify staff" }, { status: 500 });
  }
}
