import { nextAuthAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { Role } from "@/lib/types";

export const runtime = "nodejs";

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

export default nextAuthAuth((req) => {
  const { nextUrl } = req;
  const isAuthPage = nextUrl.pathname === "/signin";
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role as Role | undefined;
  const userStatus = req.auth?.user?.status as string | undefined;

  const isProtectedRoute = safePrefixes.some((prefix) => nextUrl.pathname.startsWith(prefix));

  if (isAuthPage) {
    if (isLoggedIn && userRole && userStatus === "APPROVED") {
      return NextResponse.redirect(new URL(getRoleDashboard(userRole), nextUrl));
    }
    return;
  }

  if (isProtectedRoute) {
    if (!isLoggedIn) {
      const url = new URL("/signin", nextUrl);
      url.searchParams.set("next", nextUrl.pathname);
      return NextResponse.redirect(url);
    }
    
    if (userStatus !== "APPROVED") {
      return NextResponse.redirect(new URL("/signin?error=pending_approval", nextUrl));
    }

    const matchedPrefix = safePrefixes.find((prefix) => nextUrl.pathname.startsWith(prefix));
    if (matchedPrefix && userRole) {
      const allowedRoles = ROUTE_ROLES[matchedPrefix];
      if (!allowedRoles.includes(userRole)) {
        return NextResponse.redirect(new URL(getRoleDashboard(userRole), nextUrl));
      }
    }
  }

  return;
});

export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/technician/:path*", "/staff/:path*", "/portal/:path*", "/signin"],
};
