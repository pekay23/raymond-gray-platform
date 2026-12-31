import { z } from "zod";

const shortText = z.string().trim().max(500);
export const vehicleBookingV2Schema = z.object({
  clientRequestId: z.string().uuid(),
  journey: z.enum(["service", "repair", "roadside", "recovery", "diagnostics", "assessment"]),
  fullName: z.string().trim().min(2).max(160),
  whatsappNumber: z.string().regex(/^\+?[\d\s\-().]{7,30}$/),
  email: z.string().email().max(320).or(z.literal("")).optional(),
  vehicleMake: z.string().trim().min(1).max(100),
  vehicleModel: z.string().trim().min(1).max(100),
  regNumber: z.string().trim().min(1).max(30),
  vehicleYear: z.string().refine(v => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1886 && Number(v) <= 2200)).optional(),
  vin: z.string().trim().max(32).optional(), mileage: z.string().refine(v => v === "" || (/^\d{1,8}$/.test(v) && Number(v) <= 10000000)).optional(),
  powertrain: z.string().trim().max(80).optional(), servicePackage: z.enum(["", "A1", "A2", "B1", "B2"]).optional(),
  attendance: z.string().trim().max(160).optional(), location: shortText, mobility: shortText.optional(),
  safetyConcerns: shortText.optional(), incidentType: z.string().trim().max(80).optional(),
  requestedRecovery: z.boolean().optional(), recoveryDestination: shortText.optional(),
  payerType: z.string().trim().max(80).optional(), payerName: shortText.optional(), claimReference: z.string().trim().max(160).optional(),
  preferredDate: z.union([z.iso.date(), z.literal("")]).optional(),
  preferredTime: z.string().regex(/^(|([01][0-9]|2[0-3]):[0-5][0-9])$/).optional(),
  diagnosticEquipmentRequested: z.boolean().optional(),
  description: z.string().trim().min(1).max(4000), consent: z.literal(true),
  honeypot: z.string().max(200).optional(), formLoadedAt: z.number().finite().optional(),
}).strict();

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
