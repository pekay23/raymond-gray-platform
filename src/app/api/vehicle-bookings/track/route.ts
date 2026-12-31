import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { allowVehicleBookingRequest } from "@/server/services/vehicle-booking-rate-limit";
import { readVmmsBookingStatus, verifyBookingTrackingToken } from "@/server/services/vehicle-booking-tracking";
import { BodyTooLarge, readBoundedJson } from "@/lib/read-bounded-json";

const schema = z.object({ bookingReference: z.string().regex(/^RGV-\d{5,12}$/), trackingToken: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  try {
    if (!(await allowVehicleBookingRequest(request, "track", 10)))
      return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  } catch {
    return NextResponse.json({ error: "Tracking temporarily unavailable" }, { status: 503, headers });
  }
  let body: unknown;
  try { body = await readBoundedJson(request, 2048); }
  catch (error) {
    return NextResponse.json({ error: "Access could not be verified" }, { status: error instanceof BodyTooLarge ? 413 : 400, headers });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Access could not be verified" }, { status: 400, headers });
  const booking = await prisma.vehicleBooking.findUnique({ where: { jobId: parsed.data.bookingReference },
    select: { id: true, clientRequestId: true, jobId: true, transfer: { select: { state: true } } } });
  if (!booking?.clientRequestId || !verifyBookingTrackingToken(booking.jobId, booking.clientRequestId, parsed.data.trackingToken)) {
    return NextResponse.json({ error: "Access could not be verified" }, { status: 403, headers });
  }
  const serviceRequestStatus = booking.transfer?.state === "DELIVERED"
    ? await readVmmsBookingStatus(booking.id, booking.jobId) : null;
  return NextResponse.json({ bookingReference: booking.jobId, transferStatus: booking.transfer?.state ?? "PENDING",
    serviceRequestStatus }, { headers });
}
