import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import type { Role } from "@/lib/types";

/** Route access rules keyed by path prefix. */
const ROUTE_ROLES: Record<string, Role[]> = {
  "/admin": ["ADMIN", "SUPER_ADMIN"],
  "/staff": ["STAFF", "ADMIN", "SUPER_ADMIN"],
  "/technician": ["TECHNICIAN", "ADMIN", "SUPER_ADMIN"],
  "/client": ["CLIENT", "ADMIN", "SUPER_ADMIN"],
  // Shared authenticated area (asset QR scan/detail) — any approved role.
  "/portal": ["CLIENT", "STAFF", "TECHNICIAN", "ADMIN", "SUPER_ADMIN"],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(toSet) {
          toSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          toSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    }
  );

  // IMPORTANT: do not run logic between client creation and getUser().
  let user = null;
  let role: Role | undefined;
  let status: string | undefined;
  let isApproved = false;

  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
    role = user?.app_metadata?.role as Role | undefined;
    status = user?.app_metadata?.status as string | undefined;
    isApproved = status === "APPROVED";
  } catch (err) {
    const error = err as { code?: string; message?: string };
    // If the refresh token is invalid, clear cookies and redirect to signin
    if (error.code === "refresh_token_not_found" || error.message?.includes("Refresh Token Not Found")) {
      const signInUrl = new URL("/signin", req.url);
      res = NextResponse.redirect(signInUrl);
      // We rely on the client redirecting and the signin page clearing local state, 
      // but we can also attempt to clear the auth cookies explicitly.
      req.cookies.getAll().forEach((cookie) => {
        if (cookie.name.includes("sb-") && cookie.name.includes("-auth-token")) {
          res.cookies.delete(cookie.name);
        }
      });
      return res;
    }
  }


  // Authenticated user hitting /signin → send to their dashboard.
  if (pathname === "/signin") {
    if (user && isApproved) return NextResponse.redirect(new URL(getRoleDashboard(role), req.url));
    return res;
  }

  // Unauthenticated → signin with a safe callback.
  if (!user) {
    const signInUrl = new URL("/signin", req.url);
    const safePrefixes = ["/admin", "/technician", "/client", "/staff", "/portal"];
    const callbackUrl = safePrefixes.some((p) => pathname.startsWith(p)) ? pathname : "/";
    signInUrl.searchParams.set("callbackUrl", callbackUrl);
    return NextResponse.redirect(signInUrl);
  }

  // Wrong-role access → bounce to the role's own dashboard.
  for (const [prefix, allowed] of Object.entries(ROUTE_ROLES)) {
    if (pathname.startsWith(prefix) && (!isApproved || !role || !allowed.includes(role))) {
      return NextResponse.redirect(new URL(getRoleDashboard(role), req.url));
    }
  }

  return res;
}

function getRoleDashboard(role?: Role): string {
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
      return "/signin";
  }
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/technician/:path*", "/staff/:path*", "/portal/:path*", "/signin"],
};
