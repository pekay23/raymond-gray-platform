import { NextResponse } from "next/server";
import { vehicleBookingV2Schema } from "@/lib/validations/vehicle-bookings";
import { allowVehicleBookingRequest } from "@/server/services/vehicle-booking-rate-limit";
import { BookingConflict, persistVehicleBooking } from "@/server/services/vehicle-booking-intake";
import { bookingTrackingToken } from "@/server/services/vehicle-booking-tracking";
import { BodyTooLarge, readBoundedJson } from "@/lib/read-bounded-json";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://vehicleservices.raymond-gray.org",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
  Vary: "Origin",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: Request) {
  try {
    if (!(await allowVehicleBookingRequest(request, "submit", 5)))
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429, headers: corsHeaders });
    const parsed = vehicleBookingV2Schema.safeParse(await readBoundedJson(request, 65536));
    if (!parsed.success) return NextResponse.json({ outcome: "invalid", error: "Invalid booking details" }, { status: 400, headers: corsHeaders });
    const { booking, transferState } = await persistVehicleBooking(parsed.data);
    return NextResponse.json({ success: true, persisted: true, bookingReference: booking.jobId,
      jobId: booking.jobId, bookingStatus: booking.status, vmmsTransferStatus: transferState,
      trackingToken: bookingTrackingToken(booking.jobId, parsed.data.clientRequestId) }, { headers: corsHeaders });
  } catch (error) {
    if (error instanceof BodyTooLarge) return NextResponse.json({ outcome: "invalid", error: "Request too large" }, { status: 413, headers: corsHeaders });
    if (error instanceof SyntaxError) return NextResponse.json({ outcome: "invalid", error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
    if (error instanceof BookingConflict) return NextResponse.json({ outcome: "conflict", error: error.message }, { status: 409, headers: corsHeaders });
    console.error("[Vehicle Booking] Booking persistence failed");
    return NextResponse.json({ outcome: "unavailable", error: "Booking could not be saved" }, { status: 500, headers: corsHeaders });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Legacy vehicle portal is archived" }, { status: 410 });
}
