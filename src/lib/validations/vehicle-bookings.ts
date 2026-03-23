import { z } from "zod";

export const vehicleBookingCreateSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  whatsappNumber: z.string().regex(/^\+?[\d\s\-()]{7,20}$/, "Invalid WhatsApp number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  location: z.string().min(1, "Location is required"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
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

export type VehicleBookingCreateInput = z.infer<typeof vehicleBookingCreateSchema>;
export type VehicleBookingStatusInput = z.infer<typeof vehicleBookingStatusSchema>;
export type VehicleBookingUpdateInput = z.infer<typeof vehicleBookingUpdateSchema>;
