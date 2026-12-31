import { nextAuthAuth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { routeRoleRedirect } from "@/lib/route-role-policy";
export const proxy = nextAuthAuth(req => {
  const target = routeRoleRedirect(req.nextUrl.pathname, req.auth ? {role: req.auth.user?.role, status: req.auth.user?.status} : null);
  return target ? NextResponse.redirect(new URL(target,req.nextUrl)) : undefined;
});
export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/technician/:path*", "/staff/:path*", "/portal/:path*", "/signin"],
};
