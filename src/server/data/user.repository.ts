import { prisma } from "@/lib/prisma";
import type { User, Role } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";

/**
 * User Repository
 * 
 * Provides data access methods for User entities.
 */
export class UserRepository {
  /**
   * Find a user by ID
   */
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  /**
   * Find a user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Find all users with optional filtering
   */
  async findAll(options?: {
    role?: Role;
    includeCount?: boolean;
  }): Promise<User[]> {
    const where: { role?: Role } = {};
    
    if (options?.role) {
      where.role = options.role;
    }

    return prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
    });
  }

  /**
   * Find all technicians
   */
  async findTechnicians(): Promise<User[]> {
    return prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Find technicians with active jobs
   */
  async findTechniciansWithActiveJobs(): Promise<User[]> {
    return prisma.user.findMany({
      where: {
        role: "TECHNICIAN",
        assignedJobs: {
          some: { status: "IN_PROGRESS" },
        },
      },
      include: {
        assignedJobs: {
          where: { status: "IN_PROGRESS" },
        },
      },
    });
  }

  /**
   * Count users by role
   */
  async countByRole(role: Role): Promise<number> {
    return prisma.user.count({
      where: { role },
    });
  }

  /**
   * Create a new user
   */
  async create(data: {
    name: string;
    email: string;
    password?: string;
    role: Role;
    image?: string;
  }): Promise<User> {
    return prisma.user.create({
      data,
    });
  }

  /**
   * Update a user
   */
  async update(id: string, data: Prisma.UserUncheckedUpdateInput): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a user
   */
  async delete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }

  /**
   * Get user with notification count
   */
  async findWithNotificationCount(id: string): Promise<(User & { _count: { notifications: number } }) | null> {
    return prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: { notifications: true },
        },
      },
    });
  }
}

// Export singleton instance
export const userRepository = new UserRepository();
