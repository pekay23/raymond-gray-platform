import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse, type NextRequest } from "next/server";
import type { Session } from "next-auth";
import { Role } from "@/lib/types";

/**
 * Route access rules keyed by path prefix.
 * Each entry lists which roles may access that section.
 */
const ROUTE_ROLES: Record<string, Role[]> = {
  "/admin": ["ADMIN"],
  "/technician": ["TECHNICIAN"],
  "/client": ["CLIENT", "ADMIN"],
};

const { auth } = NextAuth(authConfig);

export default auth((req: NextRequest & { auth: Session | null }) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Authenticated user visiting /signin — redirect to their dashboard
  if (pathname === "/signin" && session) {
    const redirectPath = getRoleDashboard(session.user?.role as Role);
    return NextResponse.redirect(new URL(redirectPath, req.url));
  }

  // Unauthenticated — redirect to signin with callback (unless already going to signin)
  if (!session) {
    if (pathname === "/signin") {
      return NextResponse.next();
    }
    const signInUrl = new URL("/signin", req.url);
    // Only allow known portal paths as callback URLs to prevent open redirects
    const safePrefixes = ["/admin", "/technician", "/client"];
    const callbackUrl = safePrefixes.some(p => pathname.startsWith(p)) ? pathname : "/";
    signInUrl.searchParams.set("callbackUrl", callbackUrl);
    return NextResponse.redirect(signInUrl);
  }

  const role = session.user?.role;

  // Check each route prefix against session role
  for (const [prefix, allowedRoles] of Object.entries(ROUTE_ROLES)) {
    if (pathname.startsWith(prefix) && (!role || !allowedRoles.includes(role as Role))) {
      // Redirect to appropriate dashboard if authenticated but wrong role
      const redirectPath = getRoleDashboard(role as Role);
      return NextResponse.redirect(new URL(redirectPath, req.url));
    }
  }

  return NextResponse.next();
});

/**
 * Returns the dashboard path for a given role.
 */
function getRoleDashboard(role?: Role): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "TECHNICIAN":
      return "/technician/dashboard";
    case "CLIENT":
      return "/client/dashboard";
    default:
      return "/signin";
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/client/:path*",
    "/technician/:path*",
    "/signin",
  ],
};
