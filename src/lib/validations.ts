/**
 * Validation schemas for the Raymond Gray Platform
 * 
 * This file re-exports all domain-specific validation schemas for backward compatibility.
 * New code should import directly from domain files:
 * - @/lib/validations/auth
 * - @/lib/validations/inquiries
 * - @/lib/validations/discovery
 * - @/lib/validations/vehicle-bookings
 * - @/lib/validations/users
 * - @/lib/validations/theme
 */

// Auth validations
export {
  passwordSchema,
  signupSchema,
  resetPasswordSchema,
  verifyTokenSchema,
} from "./validations/auth";

export type {
  SignupInput,
  ResetPasswordInput,
  VerifyTokenInput,
} from "./validations/auth";

// Inquiry validations
export {
  contactSchema,
  inquiryStatusSchema,
  inquiryUpdateSchema,
  assignTechSchema,
  jobCodeSchema,
  confirmArrivalSchema,
} from "./validations/inquiries";

export type {
  ContactInput,
  InquiryStatusInput,
  InquiryUpdateInput,
  AssignTechInput,
  JobCodeInput,
  ConfirmArrivalInput,
} from "./validations/inquiries";

// Discovery validations
export {
  discoveryReportSchema,
} from "./validations/discovery";

export type {
  DiscoveryReportInput,
} from "./validations/discovery";

// Vehicle booking validations
export {
  vehicleBookingCreateSchema,
  vehicleBookingStatusSchema,
  vehicleBookingUpdateSchema,
} from "./validations/vehicle-bookings";

export type {
  VehicleBookingCreateInput,
  VehicleBookingStatusInput,
  VehicleBookingUpdateInput,
} from "./validations/vehicle-bookings";

// User validations
export {
  adminUserCreateSchema,
  adminUserUpdateSchema,
} from "./validations/users";

export type {
  AdminUserCreateInput,
  AdminUserUpdateInput,
} from "./validations/users";

// Theme validations
export {
  themeDataSchema,
} from "./validations/theme";

export type {
  ThemeDataInput,
} from "./validations/theme";
