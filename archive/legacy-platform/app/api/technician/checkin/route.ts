import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";

/** Geofence radius (metres) within which a check-in is accepted. */
const RADIUS_M = 300;

/** Haversine distance in metres between two lat/long points. */
function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

const INCLUDE = { facility: { select: { id: true, name: true } } } as const;

/** GET — the technician's currently-open check-in (on site), if any. */
export async function GET() {
  const r = await requireRole("TECHNICIAN");
  if ("error" in r) return r.error;
  try {
    const current = await prisma.checkIn.findFirst({
      where: { userId: r.session.user.id, checkOutAt: null },
      orderBy: { checkInAt: "desc" },
      include: INCLUDE,
    });
    return NextResponse.json({ current });
  } catch (e) {
    return apiError("Failed to load check-in", 500, e);
  }
}

/** POST — check in at a facility; geolocation is validated against the facility radius. */
export async function POST(req: Request) {
  const r = await requireRole("TECHNICIAN");
  if ("error" in r) return r.error;

  try {
    const { facilityId, latitude, longitude, manualOverride } = await req.json();
    if (!facilityId) return apiError("facilityId is required", 400);

    const facility = await prisma.facility.findUnique({
      where: { id: facilityId },
      select: { id: true, name: true, latitude: true, longitude: true },
    });
    if (!facility) return apiError("Facility not found", 404);

    let distanceM: number | null = null;
    let override = Boolean(manualOverride);

    if (facility.latitude != null && facility.longitude != null && latitude != null && longitude != null) {
      distanceM = distanceMeters(latitude, longitude, facility.latitude, facility.longitude);
      if (distanceM > RADIUS_M && !override) {
        return NextResponse.json(
          { error: "out_of_range", message: `You appear to be ${distanceM}m from ${facility.name} (allowed ${RADIUS_M}m).`, distanceM },
          { status: 422 }
        );
      }
    } else {
      // No coordinates to verify against → record as a manual (unverified) check-in.
      override = true;
    }

    // Close any open check-in first (one active site at a time).
    await prisma.checkIn.updateMany({
      where: { userId: r.session.user.id, checkOutAt: null },
      data: { checkOutAt: new Date() },
    });

    const checkIn = await prisma.checkIn.create({
      data: {
        userId: r.session.user.id,
        facilityId,
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        distanceM,
        manualOverride: override,
      },
      include: INCLUDE,
    });

    return NextResponse.json({ current: checkIn }, { status: 201 });
  } catch (e) {
    return apiError("Failed to check in", 500, e);
  }
}

/** PATCH — check out of the current site. */
export async function PATCH() {
  const r = await requireRole("TECHNICIAN");
  if ("error" in r) return r.error;
  try {
    await prisma.checkIn.updateMany({
      where: { userId: r.session.user.id, checkOutAt: null },
      data: { checkOutAt: new Date() },
    });
    return NextResponse.json({ current: null });
  } catch (e) {
    return apiError("Failed to check out", 500, e);
  }
}
