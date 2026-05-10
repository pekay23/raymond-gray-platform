import { inquiryRepository } from "../data/inquiry.repository";
import type { Inquiry } from "@/generated/prisma/client";

/**
 * Result type for service operations
 */
export type ServiceResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Inquiry Service
 * 
 * Contains business logic for inquiry operations.
 * Part of the business logic layer following the service pattern.
 */
export class InquiryService {
  /**
   * Get all inquiries for admin dashboard
   */
  async getInquiriesForAdmin(): Promise<ServiceResult<Inquiry[]>> {
    try {
      const inquiries = await inquiryRepository.findAll({
        orderBy: { createdAt: "desc" },
      });
      return { success: true, data: inquiries };
    } catch {
      return { success: false, error: "Failed to fetch inquiries" };
    }
  }

  /**
   * Get inquiries assigned to a technician
   */
  async getInquiriesForTechnician(technicianId: string): Promise<ServiceResult<Inquiry[]>> {
    try {
      const inquiries = await inquiryRepository.findAll({
        technicianId,
        orderBy: { createdAt: "desc" },
      });
      return { success: true, data: inquiries };
    } catch {
      return { success: false, error: "Failed to fetch technician inquiries" };
    }
  }

  /**
   * Get active jobs for admin
   */
  async getActiveJobs(): Promise<ServiceResult<Inquiry[]>> {
    try {
      const inquiries = await inquiryRepository.findAll({
        status: "IN_PROGRESS",
      });
      return { success: true, data: inquiries };
    } catch {
      return { success: false, error: "Failed to fetch active jobs" };
    }
  }

  /**
   * Assign a technician to an inquiry
   */
  async assignTechnician(
    inquiryId: number,
    technicianId: string
  ): Promise<ServiceResult<Inquiry>> {
    try {
      // Verify the inquiry exists
      const inquiry = await inquiryRepository.findById(inquiryId);
      if (!inquiry) {
        return { success: false, error: "Inquiry not found" };
      }

      // Verify the technician exists and has correct role
      // This would typically call a UserService

      const updated = await inquiryRepository.assignTechnician(inquiryId, technicianId);
      return { success: true, data: updated };
    } catch {
      return { success: false, error: "Failed to assign technician" };
    }
  }

  /**
   * Start a job with code verification
   */
  async startJob(jobId: number, code: string): Promise<ServiceResult<Inquiry>> {
    try {
      const updated = await inquiryRepository.startJob(jobId, code);
      return { success: true, data: updated };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to start job";
      return { success: false, error: message };
    }
  }

  /**
   * Complete a job with code verification
   */
  async completeJob(jobId: number, code: string): Promise<ServiceResult<Inquiry>> {
    try {
      const updated = await inquiryRepository.completeJob(jobId, code);
      return { success: true, data: updated };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to complete job";
      return { success: false, error: message };
    }
  }

  /**
   * Get inquiry statistics for dashboard
   */
  async getStats(): Promise<ServiceResult<{
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    activeJobs: number;
  }>> {
    try {
      const [statusCounts, activeJobs] = await Promise.all([
        inquiryRepository.countByStatus(),
        inquiryRepository.countActive(),
      ]);

      const getCount = (status: string) =>
        statusCounts.find((s) => s.status === status)?.count ?? 0;

      const total = statusCounts.reduce((sum, s) => sum + s.count, 0);

      return {
        success: true,
        data: {
          total,
          pending: getCount("PENDING"),
          inProgress: getCount("IN_PROGRESS"),
          resolved: getCount("RESOLVED"),
          activeJobs,
        },
        };
    } catch {
      return { success: false, error: "Failed to fetch statistics" };
    }
  }
}

// Export singleton instance
export const inquiryService = new InquiryService();
