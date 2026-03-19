/**
 * Type definitions for the application.
 * These types mirror the Prisma schema enums.
 */

// Role enum - mirrors Prisma schema enum Role
export const Role = {
  ADMIN: "ADMIN",
  TECHNICIAN: "TECHNICIAN",
  CLIENT: "CLIENT",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

// Inquiry status enum
export const InquiryStatus = {
  PENDING: "PENDING",
  ASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
} as const;

export type InquiryStatus = (typeof InquiryStatus)[keyof typeof InquiryStatus];

// Vehicle booking status enum
export const VehicleBookingStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export type VehicleBookingStatus = (typeof VehicleBookingStatus)[keyof typeof VehicleBookingStatus];
