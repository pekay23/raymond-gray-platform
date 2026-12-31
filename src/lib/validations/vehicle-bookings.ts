import { z } from "zod";

export const vehicleBookingCreateSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(200),
  whatsappNumber: z.string().regex(/^\+?[\d\s\-().]{7,30}$/, "Invalid WhatsApp number"),
  email: z.string().email("Invalid email").max(320).optional().or(z.literal("")),
  location: z.string().max(500), // Allowing empty string for workshop drop-offs
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  vehicleMake: z.string().min(1, "Vehicle make is required").max(100),
  vehicleModel: z.string().min(1, "Vehicle model is required").max(100),
  regNumber: z.string().min(1, "Registration number is required").max(30),
  odometer: z.string().max(20).optional(),
  serviceType: z.enum(["A1", "A2", "B1", "B2", "Repairs", "Diagnostics"]),
  description: z.string().min(1, "Description is required").max(5000),
  preferredDate: z.string().optional(),
  bookingOption: z.enum(["dropoff", "callout"]).optional(),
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
  invoiceNo: z.string().max(100).optional(),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]).optional(),
  notes: z.string().max(5000).optional(),
});

export type VehicleBookingCreateInput = z.infer<typeof vehicleBookingCreateSchema>;
export type VehicleBookingStatusInput = z.infer<typeof vehicleBookingStatusSchema>;
export type VehicleBookingUpdateInput = z.infer<typeof vehicleBookingUpdateSchema>;
