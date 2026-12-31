import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron-authorization";
import { deliverVehicleBookings } from "@/server/services/vehicle-booking-delivery";
import { expireVehicleBookingRateLimits } from "@/server/services/vehicle-booking-rate-limit";

export async function GET(request: Request) {
  if (!isCronAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await expireVehicleBookingRateLimits();
  return NextResponse.json(await deliverVehicleBookings(), { headers: { "Cache-Control": "no-store" } });
}
