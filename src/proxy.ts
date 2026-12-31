import { NextResponse, type NextRequest } from "next/server";
export function proxy(req: NextRequest, _event?: unknown) {
  const path = req.nextUrl.pathname;
  if (/^\/(?:inquiries|ifm-archive)(?:\/|$)/.test(path))
    return new NextResponse(null, { status: 410 });
  if (/^\/(?:signin|auth|admin|staff|technician|client|portal)(?:\/|$)/.test(path)) {
    if (!["GET", "HEAD"].includes(req.method)) return new NextResponse(null, { status: 405 });
    return NextResponse.redirect("https://vmms.raymond-gray.org/", 307);
  }
  if (path.startsWith("/api/") && ![
    "/api/vehicle-bookings", "/api/vehicle-bookings/track", "/api/vehicle-bookings/pricing",
    "/api/support-services", "/api/contact", "/api/public-discovery",
    "/api/migration-preflight-internal", "/api/cron/vehicle-booking-delivery", "/api/internal/vehicle-booking-transfers/review",
  ].includes(path)) return NextResponse.json({ error: "Legacy portal is archived" }, { status: 410 });
  if (path === "/api/vehicle-bookings" && !["POST", "OPTIONS"].includes(req.method))
    return NextResponse.json({ error: "Legacy portal is archived" }, { status: 410 });
  return NextResponse.next();
}
export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/technician/:path*", "/staff/:path*", "/portal/:path*", "/signin/:path*", "/auth/:path*", "/inquiries/:path*", "/ifm-archive/:path*", "/api/:path*"],
};
