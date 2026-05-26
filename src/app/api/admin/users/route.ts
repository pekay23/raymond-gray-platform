import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hash } from "bcryptjs";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@/lib/validations/users";
import { generateUserDisplayId } from "@/lib/user-id";

async function syncAuthClaims(authId: string | null | undefined, role: string, status: string) {
  if (!authId) return;

  const { error } = await supabaseAdmin.auth.admin.updateUserById(authId, {
    app_metadata: { role, status },
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function GET() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: { role: 'asc' },
      select: { 
        id: true,
        displayId: true,
        name: true, 
        email: true, 
        role: true, 
        status: true,
        specialty: true,
        image: true,
        companyId: true,
        baseFacilityId: true,
        company: { select: { id: true, name: true } },
        baseFacility: { select: { id: true, name: true, companyId: true } },
        emailVerified: true,
        _count: {
          select: {
            vehicleJobs: true,
            assignedJobs: true,
          }
        }
      }
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("[Admin Users GET]", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = adminUserCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { name, email, password, role, status, specialty } = result.data;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await hash(password, 12);
    const displayId = await generateUserDisplayId();

    const newUser = await prisma.user.create({
      data: { 
        name, 
        email, 
        password: hashedPassword, 
        role, 
        status: status || "APPROVED",
        specialty,
        emailVerified: new Date(),
        displayId,
      },
      select: { id: true, displayId: true, name: true, email: true, role: true, status: true, specialty: true, emailVerified: true },
    });

    return NextResponse.json(newUser);
  } catch (error) {
    console.error("[Admin Users POST]", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = adminUserUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { id, displayId, name, email, password, role, image, status, specialty, companyId, baseFacilityId } = result.data;

    // Verify user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, authId: true, role: true, status: true, displayId: true },
    });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check displayId uniqueness if changing
    if (displayId && displayId !== existingUser.displayId) {
      const conflict = await prisma.user.findUnique({ where: { displayId } });
      if (conflict) {
        return NextResponse.json({ error: `Display ID "${displayId}" is already taken` }, { status: 409 });
      }
    }

    const normalizedCompanyId = companyId === "" ? null : companyId;
    const normalizedBaseFacilityId = baseFacilityId === "" ? null : baseFacilityId;

    if (normalizedBaseFacilityId) {
      const facility = await prisma.facility.findUnique({
        where: { id: normalizedBaseFacilityId },
        select: { id: true, companyId: true },
      });
      if (!facility) {
        return NextResponse.json({ error: "Base facility not found" }, { status: 404 });
      }
      if (normalizedCompanyId && facility.companyId !== normalizedCompanyId) {
        return NextResponse.json({ error: "Base facility must belong to the selected company" }, { status: 400 });
      }
    }

    if (role !== undefined || status !== undefined) {
      await syncAuthClaims(
        existingUser.authId,
        role ?? existingUser.role,
        status ?? existingUser.status
      );
    }

    const updateData: Record<string, string | null | undefined> = {};
    if (displayId !== undefined) updateData.displayId = displayId;
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    if (specialty !== undefined) updateData.specialty = specialty;
    if (image !== undefined) updateData.image = image;
    if (companyId !== undefined) updateData.companyId = normalizedCompanyId;
    if (baseFacilityId !== undefined) updateData.baseFacilityId = normalizedBaseFacilityId;
    if (password) {
      updateData.password = await hash(password, 12);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        displayId: true,
        name: true,
        email: true,
        role: true,
        status: true,
        specialty: true,
        emailVerified: true,
        image: true,
        authId: true,
        companyId: true,
        baseFacilityId: true,
        company: { select: { id: true, name: true } },
        baseFacility: { select: { id: true, name: true, companyId: true } },
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("[Admin Users PATCH]", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  // Prevent self-deletion
  if (id === session.user.id) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  try {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, authId: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.authId) {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(user.authId);
      if (error) {
        return NextResponse.json({ error: "Failed to revoke auth account" }, { status: 502 });
      }
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Admin Users DELETE]", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}