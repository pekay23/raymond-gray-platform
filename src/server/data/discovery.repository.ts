import { prisma } from "@/lib/prisma";
import type { DiscoveryReport } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";

/**
 * Discovery Report Repository
 * 
 * Provides data access methods for DiscoveryReport entities.
 */
export class DiscoveryRepository {
  /**
   * Find all discovery reports
   */
  async findAll(options?: {
    authorId?: string;
    clientId?: string;
    orderBy?: { [key: string]: "asc" | "desc" };
  }): Promise<DiscoveryReport[]> {
    const where: { authorId?: string; clientId?: string | null } = {};
    
    if (options?.authorId) {
      where.authorId = options.authorId;
    }
    
    if (options?.clientId) {
      where.clientId = options.clientId;
    }

    return prisma.discoveryReport.findMany({
      where,
      orderBy: options?.orderBy || { createdAt: "desc" },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
        client: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Find a single report by ID
   */
  async findById(id: string): Promise<DiscoveryReport | null> {
    return prisma.discoveryReport.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
        client: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Find reports by client email
   */
  async findByClientEmail(email: string): Promise<DiscoveryReport[]> {
    const client = await prisma.user.findUnique({
      where: { email },
    });
    
    if (!client) {
      return [];
    }

    return prisma.discoveryReport.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Create a new discovery report
   */
  async create(data: {
    authorId: string;
    clientId?: string;
    meetingDate: Date;
    contactPerson?: string;
    meetingLocation?: string;
    platform?: string;
    rgAttendees?: string[];
    opportunityType?: string;
    sitesDiscussed?: number;
    clientObjectives?: string;
    painPoints?: string;
    portfolioSnapshot?: Prisma.JsonObject;
    handoverDocsAvailable?: boolean;
    dlpPeriod?: string;
    keyOEMWarranties?: string;
    snagListKnown?: boolean;
    asBuiltDrawings?: boolean;
    complianceReqs?: string;
    servicesRequired?: string[];
    otherServices?: string;
    responseTimes?: string;
    reportingFrequency?: string;
    requiredKPIs?: string;
    approvalThresholds?: string;
    communicationChannels?: string;
    preferredModel?: string;
    budgetConstraints?: string;
    contractTerm?: string;
    startDate?: string;
    decisionTimeline?: string;
    nextSteps?: Prisma.JsonObject;
    additionalNotes?: string;
    preparedBy?: string;
    signature?: string;
  }): Promise<DiscoveryReport> {
    return prisma.discoveryReport.create({
      data,
    });
  }

  /**
   * Update a discovery report
   */
  async update(id: string, data: Prisma.DiscoveryReportUncheckedUpdateInput): Promise<DiscoveryReport> {
    return prisma.discoveryReport.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a discovery report
   */
  async delete(id: string): Promise<void> {
    await prisma.discoveryReport.delete({
      where: { id },
    });
  }

  /**
   * Count all reports
   */
  async count(): Promise<number> {
    return prisma.discoveryReport.count();
  }

  /**
   * Count reports by opportunity type
   */
  async countByOpportunityType(): Promise<{ type: string; count: number }[]> {
    const result = await prisma.discoveryReport.groupBy({
      by: ["opportunityType"],
      _count: { id: true },
    });
    
    return result
      .filter((r) => r.opportunityType !== null)
      .map((r) => ({
        type: r.opportunityType as string,
        count: r._count.id,
      }));
  }
}

// Export singleton instance
export const discoveryRepository = new DiscoveryRepository();
