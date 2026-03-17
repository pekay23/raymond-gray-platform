import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number");

export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: passwordSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: passwordSchema,
});

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\+?[\d\s\-()]{7,20}$/, "Invalid phone number").optional().or(z.literal("")),
  address: z.string().optional(),
  serviceType: z.string().optional(),
  message: z.string().min(1, "Message is required"),
  honeypot: z.string().optional(),
  formLoadedAt: z.number().optional(),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(["PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED"]),
});

export const assignTechSchema = z.object({
  technicianId: z.string().min(1, "Technician ID is required"),
});

export const jobCodeSchema = z.object({
  jobId: z.number().int().positive("Invalid job ID"),
  code: z.string().min(4, "Code must be at least 4 characters").max(12),
});

export const confirmArrivalSchema = z.object({
  workOrder: z.string().min(1, "Work order is required"),
  code: z.string().min(1, "Code is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export const verifyTokenSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const adminUserCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: passwordSchema,
  role: z.enum(["CLIENT", "TECHNICIAN", "ADMIN"]),
});

export const adminUserUpdateSchema = z.object({
  id: z.string().min(1, "User ID is required"),
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: passwordSchema.optional(),
  role: z.enum(["CLIENT", "TECHNICIAN", "ADMIN"]).optional(),
  image: z.string().url().nullable().optional(),
});

export const discoveryReportSchema = z.object({
  clientEmail: z.string().email().optional().or(z.literal("")),
  meetingDate: z.string().min(1, "Meeting date is required"),
  contactPerson: z.string().optional(),
  meetingLocation: z.string().optional(),
  platform: z.string().optional(),
  rgAttendees: z.array(z.string()).optional(),
  opportunityType: z.string().optional(),
  sitesDiscussed: z.union([z.string(), z.number()]).optional(),
  clientObjectives: z.string().optional(),
  painPoints: z.string().optional(),
  portfolioSnapshot: z.any().optional(),
  handoverDocsAvailable: z.boolean().optional(),
  dlpPeriod: z.string().optional(),
  keyOEMWarranties: z.string().optional(),
  snagListKnown: z.boolean().optional(),
  asBuiltDrawings: z.boolean().optional(),
  complianceReqs: z.string().optional(),
  servicesRequired: z.array(z.string()).optional(),
  otherServices: z.string().optional(),
  responseTimes: z.string().optional(),
  reportingFrequency: z.string().optional(),
  requiredKPIs: z.string().optional(),
  approvalThresholds: z.string().optional(),
  communicationChannels: z.string().optional(),
  preferredModel: z.string().optional(),
  budgetConstraints: z.string().optional(),
  contractTerm: z.string().optional(),
  startDate: z.string().optional(),
  decisionTimeline: z.string().optional(),
  nextSteps: z.any().optional(),
  additionalNotes: z.string().optional(),
  preparedBy: z.string().optional(),
  signature: z.string().optional(),
});

export const vehicleBookingCreateSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  whatsappNumber: z.string().regex(/^\+?[\d\s\-()]{7,20}$/, "Invalid WhatsApp number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  location: z.string().min(1, "Location is required"),
  vehicleMake: z.string().min(1, "Vehicle make is required"),
  vehicleModel: z.string().min(1, "Vehicle model is required"),
  regNumber: z.string().min(1, "Registration number is required"),
  odometer: z.string().optional(),
  serviceType: z.enum(["A1", "A2", "B1", "B2", "Repairs", "Diagnostics"]),
  description: z.string().min(1, "Description is required"),
  preferredDate: z.string().optional(),
  photoUrls: z.array(z.string().url()).optional(),
  honeypot: z.string().optional(),
  formLoadedAt: z.number().optional(),
});

export const vehicleBookingStatusSchema = z.object({
  status: z.enum(["NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "INVOICED", "PAID"]),
});

export const vehicleBookingUpdateSchema = z.object({
  status: z.enum(["NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "INVOICED", "PAID"]).optional(),
  technicianId: z.string().optional(),
  quotedAmount: z.number().positive().optional(),
  approvedAmount: z.number().positive().optional(),
  invoiceNo: z.string().optional(),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]).optional(),
  notes: z.string().optional(),
});

export const themeDataSchema = z.record(
  z.string().startsWith("--color-"),
  z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a valid 6-digit hex color")
);
