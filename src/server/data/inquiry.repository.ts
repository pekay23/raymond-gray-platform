import { prisma } from "@/lib/prisma";
import type { Inquiry, User } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";

/**
 * Inquiry Repository
 * 
 * Provides data access methods for Inquiry entities.
 * Part of the data access layer following the repository pattern.
 */
export class InquiryRepository {
  /**
   * Find all inquiries with optional filtering
   */
  async findAll(options?: {
    status?: string;
    technicianId?: string;
    orderBy?: { [key: string]: "asc" | "desc" };
  }): Promise<Inquiry[]> {
    const where: { [key: string]: unknown } = {};
    
    if (options?.status) {
      where.status = options.status;
    }
    
    if (options?.technicianId) {
      where.technicianId = options.technicianId;
    }

    return prisma.inquiry.findMany({
      where,
      orderBy: options?.orderBy || { createdAt: "desc" },
    });
  }

  /**
   * Find a single inquiry by ID
   */
  async findById(id: number): Promise<Inquiry | null> {
    return prisma.inquiry.findUnique({
      where: { id },
    });
  }

  /**
   * Find inquiry with technician relation
   */
  async findByIdWithTechnician(id: number): Promise<Inquiry & { technician: User | null } | null> {
    return prisma.inquiry.findUnique({
      where: { id },
      include: { technician: true },
    });
  }

  /**
   * Create a new inquiry
   */
  async create(data: {
    name: string;
    email: string;
    phone?: string;
    message: string;
    address?: string;
  }): Promise<Inquiry> {
    return prisma.inquiry.create({
      data,
    });
  }

  /**
   * Update an inquiry
   */
  async update(id: number, data: Prisma.InquiryUncheckedUpdateInput): Promise<Inquiry> {
    return prisma.inquiry.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete an inquiry
   */
  async delete(id: number): Promise<void> {
    await prisma.inquiry.delete({
      where: { id },
    });
  }

  /**
   * Assign a technician to an inquiry
   */
  async assignTechnician(inquiryId: number, technicianId: string): Promise<Inquiry> {
    return prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        technicianId,
        status: "ASSIGNED",
      },
    });
  }

  /**
   * Start a job (with code verification)
   */
  async startJob(id: number, code: string): Promise<Inquiry> {
    const inquiry = await this.findById(id);
    
    if (!inquiry) {
      throw new Error("Inquiry not found");
    }
    
    if (inquiry.startCode !== code) {
      throw new Error("Invalid start code");
    }

    return prisma.inquiry.update({
      where: { id },
      data: {
        status: "IN_PROGRESS",
        startedAt: new Date(),
      },
    });
  }

  /**
   * Complete a job (with code verification)
   */
  async completeJob(id: number, code: string): Promise<Inquiry> {
    const inquiry = await this.findById(id);
    
    if (!inquiry) {
      throw new Error("Inquiry not found");
    }
    
    if (inquiry.endCode !== code) {
      throw new Error("Invalid end code");
    }

    return prisma.inquiry.update({
      where: { id },
      data: {
        status: "RESOLVED",
        completedAt: new Date(),
      },
    });
  }

  /**
   * Count inquiries by status
   */
  async countByStatus(): Promise<{ status: string; count: number }[]> {
    const result = await prisma.inquiry.groupBy({
      by: ["status"],
      _count: { status: true },
    });
    
    return result.map((r) => ({
      status: r.status,
      count: Number(r._count.status),
    }));
  }

  /**
   * Get active jobs count
   */
  async countActive(): Promise<number> {
    return prisma.inquiry.count({
      where: {
        status: { in: ["ASSIGNED", "IN_PROGRESS"] },
      },
    });
  }
}

// Export singleton instance
export const inquiryRepository = new InquiryRepository();
