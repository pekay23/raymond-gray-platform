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

    if (!staffId) {
      return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
    }

    // Lookup user in DB
    const staff = await prisma.user.findUnique({
      where: { id: staffId },
      select: {
        id: true,
        name: true,
        role: true,
        status: true,
        specialty: true,
        image: true,
        staffDepartment: true,
      },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    if (staff.status !== "APPROVED") {
      return NextResponse.json({ error: "Staff account is not active" }, { status: 403 });
    }

    if (staff.role !== "TECHNICIAN" && staff.role !== "STAFF" && staff.role !== "ADMIN" && staff.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "User is not a valid staff member" }, { status: 403 });
    }

    // TODO: In Phase 3, we can check if this staff member is actively assigned to the client's site/task.
    // For now, returning verified status with basic info.
    return NextResponse.json({
      verified: true,
      staff: {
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
