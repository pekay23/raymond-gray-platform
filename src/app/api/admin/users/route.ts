import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma, Role } from "@/generated/prisma";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hash } from "bcryptjs";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@/lib/validations/users";
import { generateUserDisplayId } from "@/lib/user-id";
import { HIDDEN_ROLES, ROLE_LEVEL } from "@/lib/types";

async function syncAuthClaims(authId: string | null | undefined, role: string, status: string) {
  if (!authId) return;

  const { error } = await supabaseAdmin.auth.admin.updateUserById(authId, {
    app_metadata: { role, status },
  });

  if (error) {
    throw new Error(error.message);
  }
}

/** Fields that should be cleared when a user's role changes */
function getRoleClearFields(newRole: string) {
  const clear: Record<string, null> = {};
  // CLIENT-only fields → clear when switching away from CLIENT
  if (newRole !== "CLIENT") {
    clear.companyId = null;
  }
  // TECHNICIAN-only fields → clear when switching away from TECHNICIAN
  if (newRole !== "TECHNICIAN") {
    clear.specialty = null;
  }
  // STAFF-only fields → clear when switching away from STAFF
  if (newRole !== "STAFF") {
    clear.staffDepartment = null;
  }
  // baseFacilityId is shared between CLIENT and TECHNICIAN
  if (newRole !== "CLIENT" && newRole !== "TECHNICIAN") {
    clear.baseFacilityId = null;
  }
  return clear;
}

const USER_SELECT = {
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
  staffDepartment: true,
  isSystemAccount: true,
  digitalCard: true,
  company: { select: { id: true, name: true } },
  baseFacility: { select: { id: true, name: true, companyId: true } },
  emailVerified: true,
  _count: { select: { vehicleJobs: true, assignedJobs: true } },
} as const;

function userOrderBy(sort: string, dir: "asc" | "desc"): Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[] {
  switch (sort) {
    case "company":
      return { company: { name: dir } };
    // "department" is computed per-role (STAFF→staffDepartment, else specialty);
    // approximate it by ordering on both (one is null per row).
    case "department":
      return [{ staffDepartment: dir }, { specialty: dir }];
    case "email":
    case "role":
    case "status":
    case "displayId":
      return { [sort]: dir };
    case "name":
    default:
      return { name: dir };
  }
}

export async function GET(req: Request) {
  const session = await auth();

  if (!session?.user || !["ADMIN", "SUPER_ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // SUPER_ADMIN can see all users; ADMIN/STAFF cannot see SUPER_ADMIN accounts.
    const baseWhere: Prisma.UserWhereInput =
      session.user.role === "SUPER_ADMIN" ? {} : { role: { notIn: HIDDEN_ROLES as unknown as Role[] } };

    const sp = new URL(req.url).searchParams;
    const pageParam = sp.get("page");

    // Legacy/embedded callers (e.g. ID-card generator) without ?page get the full list.
    if (!pageParam) {
      const users = await prisma.user.findMany({ where: baseWhere, orderBy: { role: "asc" }, select: USER_SELECT });
      return NextResponse.json({ users, currentUserRole: session.user.role });
    }

    const page = Math.max(1, parseInt(pageParam, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "10", 10) || 10));
    const q = sp.get("q")?.trim();
    const role = sp.get("role")?.trim();
    const sort = sp.get("sort") || "name";
    const dir = sp.get("dir") === "desc" ? "desc" : "asc";

    const where: Prisma.UserWhereInput = { ...baseWhere };
    if (role && role !== "ALL") where.role = role as Role;
    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { displayId: { contains: q, mode: "insensitive" } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.user.findMany({ where, orderBy: userOrderBy(sort, dir), skip: (page - 1) * limit, take: limit, select: USER_SELECT }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({ data, total, page, limit, currentUserRole: session.user.role });
  } catch (error) {
    console.error("[Admin Users GET]", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user || !["ADMIN", "SUPER_ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = adminUserCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { name, email, password, role, status, specialty, staffDepartment } = result.data;

    // Block creation of SUPER_ADMIN accounts via API
    if (role === "SUPER_ADMIN") {
      return NextResponse.json({ error: "Cannot create system accounts" }, { status: 403 });
    }

    // Ensure requester has sufficient role level to create this role
    const requesterLevel = ROLE_LEVEL[session.user.role as keyof typeof ROLE_LEVEL] ?? 0;
    const targetLevel = ROLE_LEVEL[role as keyof typeof ROLE_LEVEL] ?? 0;
    if (targetLevel > requesterLevel) {
      return NextResponse.json({ error: "Cannot create users with a higher role level than your own" }, { status: 403 });
    }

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
        specialty: role === "TECHNICIAN" ? specialty : null,
        staffDepartment: role === "STAFF" ? staffDepartment : null,
        emailVerified: new Date(),
        displayId,
      },
      select: { id: true, displayId: true, name: true, email: true, role: true, status: true, specialty: true, staffDepartment: true, emailVerified: true },
    });

    return NextResponse.json(newUser);
  } catch (error) {
    console.error("[Admin Users POST]", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();

  if (!session?.user || !["ADMIN", "SUPER_ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = adminUserUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { id, displayId, name, email, password, role, image, status, specialty, companyId, baseFacilityId, staffDepartment } = result.data;

    // Verify user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, authId: true, role: true, status: true, displayId: true, isSystemAccount: true },
    });
    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const requesterLevel = ROLE_LEVEL[session.user.role as keyof typeof ROLE_LEVEL] ?? 0;
    const targetCurrentLevel = ROLE_LEVEL[existingUser.role as keyof typeof ROLE_LEVEL] ?? 0;

    // Prevent editing users with a higher role level
    if (targetCurrentLevel > requesterLevel) {
      return NextResponse.json({ error: "Cannot modify users with a higher role level than your own" }, { status: 403 });
    }

    // Prevent assigning a role higher than the requester's own role
    if (role) {
      const targetNewLevel = ROLE_LEVEL[role as keyof typeof ROLE_LEVEL] ?? 0;
      if (targetNewLevel > requesterLevel) {
        return NextResponse.json({ error: "Cannot assign a role level higher than your own" }, { status: 403 });
      }
      
      // Prevent assigning SUPER_ADMIN role via API (even by SUPER_ADMIN — use DB directly)
      if (role === "SUPER_ADMIN" && existingUser.role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Cannot assign system role via API" }, { status: 403 });
      }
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

    // Build update payload with role-aware field clearing
    const updateData: Record<string, string | boolean | null | undefined> = {};
    if (displayId !== undefined) updateData.displayId = displayId;
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    if (specialty !== undefined) updateData.specialty = specialty;
    if (image !== undefined) updateData.image = image;
    if (companyId !== undefined) updateData.companyId = normalizedCompanyId;
    if (baseFacilityId !== undefined) updateData.baseFacilityId = normalizedBaseFacilityId;
    if (staffDepartment !== undefined) updateData.staffDepartment = staffDepartment;
    if (password) {
      updateData.password = await hash(password, 12);
    }

    // If role is changing, clear irrelevant fields
    if (role && role !== existingUser.role) {
      const clearFields = getRoleClearFields(role);
      Object.assign(updateData, clearFields);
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
        staffDepartment: true,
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

  if (!session?.user || !["ADMIN", "SUPER_ADMIN", "STAFF"].includes(session.user.role)) {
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
      select: { id: true, authId: true, role: true, isSystemAccount: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const requesterLevel = ROLE_LEVEL[session.user.role as keyof typeof ROLE_LEVEL] ?? 0;
    const targetLevel = ROLE_LEVEL[user.role as keyof typeof ROLE_LEVEL] ?? 0;

    // Prevent deletion of users with a higher role level
    if (targetLevel > requesterLevel) {
      return NextResponse.json({ error: "Cannot delete users with a higher role level than your own" }, { status: 403 });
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