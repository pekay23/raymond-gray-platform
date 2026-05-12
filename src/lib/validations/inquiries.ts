import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  email: z.string().email("Invalid email address").max(320),
  phone: z.string().regex(/^\+?[\d\s\-().]{7,30}$/, "Invalid phone number").optional().or(z.literal("")),
  address: z.string().max(500).optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  serviceType: z.string().optional(),
  message: z.string().min(1, "Message is required").max(5000),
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

export const inquiryUpdateSchema = z.object({
  status: z.enum(["PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED"]).optional(),
  technicianId: z.string().nullable().optional(),
  quotedAmount: z.number().positive().optional(),
  approvedAmount: z.number().positive().optional(),
  invoiceNo: z.string().max(100).optional(),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]).optional(),
  notes: z.string().max(5000).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type InquiryStatusInput = z.infer<typeof inquiryStatusSchema>;
export type InquiryUpdateInput = z.infer<typeof inquiryUpdateSchema>;
export type AssignTechInput = z.infer<typeof assignTechSchema>;
export type JobCodeInput = z.infer<typeof jobCodeSchema>;
export type ConfirmArrivalInput = z.infer<typeof confirmArrivalSchema>;
