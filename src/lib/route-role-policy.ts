import type { Role } from "./types";
const ROUTE_ROLES: Record<string, Role[]> = {
  "/admin": ["ADMIN", "SUPER_ADMIN"],
  "/staff": ["STAFF", "ADMIN", "SUPER_ADMIN"],
  "/technician": ["TECHNICIAN", "ADMIN", "SUPER_ADMIN"],
  "/client": ["CLIENT", "ADMIN", "SUPER_ADMIN"],
  "/portal": ["CLIENT", "STAFF", "TECHNICIAN", "ADMIN", "SUPER_ADMIN"],
};

function getRoleDashboard(role: Role) {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
      return "/admin/dashboard";
    case "STAFF":
      return "/staff/dashboard";
    case "TECHNICIAN":
      return "/technician/dashboard";
    case "CLIENT":
      return "/client/dashboard";
    default:
      return "/";
  }
}

const safePrefixes = Object.keys(ROUTE_ROLES);

export function routeRoleRedirect(pathname: string, session: {role?: unknown; status?: unknown} | null): string | null {
  const role = session?.role;
  const validRole = typeof role === "string" && Object.prototype.hasOwnProperty.call({SUPER_ADMIN:1, ADMIN:1, STAFF:1, TECHNICIAN:1, CLIENT:1}, role);
  const prefix = safePrefixes.find(prefix => pathname === prefix || pathname.startsWith(prefix + "/"));
  if (pathname === "/signin") return session?.status === "APPROVED" && validRole ? getRoleDashboard(role as Role) : null;
  if (!prefix) return null;
  if (!session) return "/signin?" + new URLSearchParams({next: pathname});
  if (session.status !== "APPROVED") return "/signin?error=pending_approval";
  if (!validRole) return "/signin?error=invalid_role";
  return ROUTE_ROLES[prefix].includes(role as Role) ? null : getRoleDashboard(role as Role);
}
export function isRolePolicyPath(pathname: string): boolean { return pathname === "/signin" || safePrefixes.some(prefix=>pathname===prefix || pathname.startsWith(prefix+"/")); }
