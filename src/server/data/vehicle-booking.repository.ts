import { prisma } from "@/lib/prisma";
import type { VehicleBooking } from "@/generated/prisma/client";
import { Prisma, VehicleBookingStatus } from "@/generated/prisma/client";

/**
 * Vehicle Booking Repository
 * 
 * Provides data access methods for VehicleBooking entities.
 */
export class VehicleBookingRepository {
  /**
   * Find all vehicle bookings
   */
  async findAll(options?: {
    status?: VehicleBookingStatus;
    technicianId?: string;
    orderBy?: { [key: string]: "asc" | "desc" };
  }): Promise<VehicleBooking[]> {
    const where: { status?: VehicleBookingStatus; technicianId?: string | null } = {};
    
    if (options?.status) {
      where.status = options.status;
    }
    
    if (options?.technicianId) {
      where.technicianId = options.technicianId;
    }

    return prisma.vehicleBooking.findMany({
      where,
      orderBy: options?.orderBy || { createdAt: "desc" },
      include: {
        technician: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Find a single booking by ID
   */
  async findById(id: string): Promise<VehicleBooking | null> {
    return prisma.vehicleBooking.findUnique({
      where: { id },
      include: {
        technician: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Find a booking by job ID
   */
  async findByJobId(jobId: string): Promise<VehicleBooking | null> {
    return prisma.vehicleBooking.findUnique({
      where: { jobId },
      include: {
        technician: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Create a new vehicle booking
   */
  async create(data: {
    jobId: string;
    fullName: string;
    whatsappNumber: string;
    email?: string;
    location: string;
    vehicleMake: string;
    vehicleModel: string;
    regNumber: string;
    odometer?: string;
    serviceType: string;
    description: string;
    preferredDate?: string;
    photoUrls?: string[];
  }): Promise<VehicleBooking> {
    return prisma.vehicleBooking.create({
      data,
    });
  }

  /**
   * Update a vehicle booking
   */
  async update(
    id: string, 
    data: Prisma.VehicleBookingUncheckedUpdateInput
  ): Promise<VehicleBooking> {
    return prisma.vehicleBooking.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a vehicle booking
   */
  async delete(id: string): Promise<void> {
    await prisma.vehicleBooking.delete({
      where: { id },
    });
  }

  /**
   * Assign a technician to a booking
   */
  async assignTechnician(bookingId: string, technicianId: string): Promise<VehicleBooking> {
    return prisma.vehicleBooking.update({
      where: { id: bookingId },
      data: {
        technicianId,
        status: "IN_PROGRESS",
      },
    });
  }

  /**
   * Update booking status
   */
  async updateStatus(
    id: string, 
    status: VehicleBookingStatus,
    additionalData?: {
      quotedAmount?: number;
      approvedAmount?: number;
      invoiceNo?: string;
      paymentStatus?: string;
      notes?: string;
    }
  ): Promise<VehicleBooking> {
    return prisma.vehicleBooking.update({
      where: { id },
      data: {
        status,
        ...additionalData,
      },
    });
  }

  /**
   * Count bookings by status
   */
  async countByStatus(): Promise<{ status: string; count: number }[]> {
    const result = await prisma.vehicleBooking.groupBy({
      by: ["status"],
      _count: { id: true },
    });
    
    return result.map((r) => ({
      status: r.status,
      count: r._count.id,
    }));
  }

  /**
   * Get active bookings count
   */
  async countActive(): Promise<number> {
    return prisma.vehicleBooking.count({
      where: {
        status: { in: ["BOOKED", "IN_PROGRESS", "QUOTED", "APPROVED"] },
      },
    });
  }
}

// Export singleton instance
export const vehicleBookingRepository = new VehicleBookingRepository();
