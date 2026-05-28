/**
 * Type definitions for the application.
 * These types mirror the Prisma schema enums.
 */

// ---------------------------------------------------------------------------
// Role enum — mirrors Prisma schema enum Role
// ---------------------------------------------------------------------------

export const Role = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  TECHNICIAN: "TECHNICIAN",
  CLIENT: "CLIENT",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

/** Role hierarchy — higher number = more access */
export const ROLE_LEVEL: Record<Role, number> = {
  CLIENT: 0,
  TECHNICIAN: 1,
  STAFF: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

/** Roles that should never appear in UI listings or dropdowns */
export const HIDDEN_ROLES: readonly Role[] = ["SUPER_ADMIN"];

/** Roles an ADMIN is allowed to assign to other users */
export const ASSIGNABLE_ROLES: readonly Role[] = ["CLIENT", "TECHNICIAN", "STAFF", "ADMIN"];

// ---------------------------------------------------------------------------
// Role-specific field visibility
// ---------------------------------------------------------------------------

/** Fields that only make sense for CLIENT users */
export const CLIENT_ONLY_FIELDS = ["companyId", "baseFacilityId"] as const;

/** Fields that only make sense for TECHNICIAN users */
export const TECHNICIAN_ONLY_FIELDS = ["specialty", "skills", "baseFacilityId"] as const;

/** Fields that only make sense for STAFF users */
export const STAFF_ONLY_FIELDS = ["staffDepartment"] as const;

// ---------------------------------------------------------------------------
// Staff department sub-types
// ---------------------------------------------------------------------------

export const StaffDepartment = {
  PHONE_OPS: "phone_ops",
  FINANCE: "finance",
  LEGAL: "legal",
  HR: "hr",
  PROCUREMENT: "procurement",
  OTHER: "other",
} as const;

export type StaffDepartment = (typeof StaffDepartment)[keyof typeof StaffDepartment];

export const STAFF_DEPARTMENT_LABELS: Record<StaffDepartment, string> = {
  phone_ops: "Phone Operator",
  finance: "Finance",
  legal: "Legal",
  hr: "Human Resources",
  procurement: "Procurement",
  other: "Other",
};

// ---------------------------------------------------------------------------
// Inquiry status enum
// ---------------------------------------------------------------------------

export const InquiryStatus = {
  PENDING: "PENDING",
  ASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
} as const;

export type InquiryStatus = (typeof InquiryStatus)[keyof typeof InquiryStatus];

// ---------------------------------------------------------------------------
// Vehicle booking status enum
// ---------------------------------------------------------------------------

export const VehicleBookingStatus = {
  NEW: "NEW",
  BOOKED: "BOOKED",
  QUOTED: "QUOTED",
  APPROVED: "APPROVED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  INVOICED: "INVOICED",
  PAID: "PAID",
} as const;

export type VehicleBookingStatus = (typeof VehicleBookingStatus)[keyof typeof VehicleBookingStatus];
