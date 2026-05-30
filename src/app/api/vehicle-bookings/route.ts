import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { vehicleBookingCreateSchema } from "@/lib/validations/vehicle-bookings";
import { generateJobId } from "@/lib/job-id";
import { sendVehicleBookingNotification } from "@/lib/email";
import { syncBookingToSheet } from "@/lib/google-sheets";

// Vehicle bookings are submitted cross-origin from the vehicles subdomain
// (vehicles.raymond-gray.org is a separate app). Allow that origin (+ localhost
// for dev) — never a wildcard.
const ALLOWED_ORIGINS = new Set([
  "https://vehicles.raymond-gray.org",
  "http://localhost:3000",
  "http://localhost:3001",
]);

function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : "https://vehicles.raymond-gray.org";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req.headers.get("origin")) });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get("origin"));
  try {
    const body = await req.json();
    const parsed = vehicleBookingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: z.treeifyError(parsed.error) },
        { status: 400, headers }
      );
    }

    const data = parsed.data;
    const jobId = await generateJobId();

    const booking = await prisma.vehicleBooking.create({
      data: {
        jobId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        vehicleMake: data.vehicleMake,
        vehicleModel: data.vehicleModel,
        serviceType: data.serviceType,
        location: data.location,
        preferredDate: data.preferredDate ? new Date(data.preferredDate) : null,
        notes: data.notes || null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
      },
    });

    // Fire-and-forget side effects (don't block the response)
    sendVehicleBookingNotification({
      jobId: booking.jobId,
      fullName: booking.fullName,
      email: booking.email,
      phone: booking.phone,
      vehicleMake: booking.vehicleMake,
      vehicleModel: booking.vehicleModel,
      serviceType: booking.serviceType,
      location: booking.location,
      preferredDate: booking.preferredDate,
      notes: booking.notes,
    }).catch((e) => console.error("[VEHICLE_BOOKING_EMAIL]", e));

    syncBookingToSheet({
      jobId: booking.jobId,
      fullName: booking.fullName,
      email: booking.email,
      phone: booking.phone,
      vehicleMake: booking.vehicleMake,
      vehicleModel: booking.vehicleModel,
      serviceType: booking.serviceType,
      location: booking.location,
      preferredDate: booking.preferredDate,
      notes: booking.notes,
      createdAt: booking.createdAt,
    }).catch((e) => console.error("[VEHICLE_BOOKING_SHEET]", e));

    return NextResponse.json({ success: true, jobId: booking.jobId }, { status: 201, headers });
  } catch (error) {
    console.error("[VEHICLE_BOOKING_POST]", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500, headers });
  }
}
