import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// TECHNICIAN: Update status of an assigned vehicle booking
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (session?.user?.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized: Technicians only" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status } = body;

  if (!status || !["IN_PROGRESS", "COMPLETED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
  }

  try {
    const booking = await prisma.vehicleBooking.findUnique({ where: { id } });
    
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.technicianId !== session.user.id) {
        return NextResponse.json({ error: "Unauthorized: Job assigned to another tech" }, { status: 403 });
    }

    const updatedBooking = await prisma.vehicleBooking.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("[Tech Vehicle Booking PATCH]", error);
    return NextResponse.json(
      { error: "Failed to update booking status" },
      { status: 500 }
    );
  }
}
