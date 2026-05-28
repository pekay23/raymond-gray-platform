import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { vehicleBookingUpdateSchema } from "@/lib/validations/vehicle-bookings";
import { CHANNELS, publishEvent } from "@/lib/realtime/events";

// ADMIN: Update a vehicle booking (status, tech assignment, quoting, invoicing)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const body = await req.json();
  const result = vehicleBookingUpdateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.format() },
      { status: 400 }
    );
  }

  try {
    const booking = await prisma.vehicleBooking.findUnique({ where: { id } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify technician exists and is valid before assignment
    if (result.data.technicianId) {
      const technician = await prisma.user.findUnique({
        where: { id: result.data.technicianId },
        select: { id: true, role: true, status: true },
      });
      if (!technician || technician.role !== "TECHNICIAN" || technician.status !== "APPROVED") {
        return NextResponse.json(
          { error: "Invalid technician: user must exist with role TECHNICIAN and status APPROVED" },
          { status: 400 }
        );
      }
    }

    const updatedBooking = await prisma.vehicleBooking.update({
      where: { id },
      data: result.data,
    });

    if (result.data.status !== undefined || result.data.technicianId !== undefined) {
      await publishEvent(CHANNELS.ops, "job:status", {
        id: updatedBooking.id,
        status: updatedBooking.status,
        technicianId: updatedBooking.technicianId,
        type: "vehicle-booking",
      });
    }

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("[Vehicle Booking PATCH]", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}

// ADMIN: Get a single vehicle booking
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const booking = await prisma.vehicleBooking.findUnique({
      where: { id },
      include: {
        technician: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("[Vehicle Booking GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

// ADMIN: Delete a vehicle booking
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const booking = await prisma.vehicleBooking.findUnique({ where: { id } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    await prisma.vehicleBooking.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Vehicle Booking DELETE]", error);
    return NextResponse.json(
      { error: "Failed to delete booking" },
      { status: 500 }
    );
  }
}
