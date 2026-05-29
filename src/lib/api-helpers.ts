import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { ROLE_LEVEL } from "@/lib/types";
import { canAccess, type Capability } from "@/lib/staff-access";

/** Standard success response */
export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

/** Standard error response — hides details in production */
export function apiError(message: string, status: number, error?: unknown) {
  const details = process.env.NODE_ENV !== "production" && error instanceof Error ? error.message : undefined;
  return NextResponse.json({ error: message, ...(details && { details }) }, { status });
}

/**
 * Require authenticated session with *minimum* role level.
 * SUPER_ADMIN always passes regardless of `minRole`.
 * Returns session or error response.
 */
export async function requireRole(minRole: Role) {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const userLevel = ROLE_LEVEL[session.user.role] ?? 0;
  const requiredLevel = ROLE_LEVEL[minRole] ?? 0;

  if (userLevel < requiredLevel) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

/**
 * Require one of the specified roles exactly.
 * SUPER_ADMIN always passes regardless of the list.
 */
export async function requireOneOfRoles(...roles: Role[]) {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  // SUPER_ADMIN always passes
  if (session.user.role === "SUPER_ADMIN" || roles.includes(session.user.role)) {
    return { session };
  }
  return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
}

/**
 * Require an estate-ops capability. ADMIN/SUPER_ADMIN always pass; STAFF is
 * gated by `staffDepartment` (see src/lib/staff-access.ts); CLIENT/TECHNICIAN
 * are rejected. Use for estate-ops APIs shared between ADMIN and STAFF.
 */
export async function requireStaffCapability(capability: Capability) {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!canAccess(session.user.role, session.user.staffDepartment, capability)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

/** Require any authenticated session. Returns session or error response. */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session };
}

/** Extract pagination params from URL search params. Defaults: page=1, limit=20, max limit=100. */
export function getPaginationParams(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
