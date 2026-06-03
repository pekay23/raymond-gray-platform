import { z } from "zod";

// Public submission shape for the support-services subdomain intake.
// The platform is the single source of truth for what a valid submission is;
// the subdomain proxy is a thin relay (see SUBDOMAIN_INTAKE_STANDARD.md).
export const supportServiceCreateSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(200),
  email: z.string().email("Invalid email").max(320).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  company: z.string().max(200).optional().or(z.literal("")),
  serviceType: z.string().max(100).optional(),
  message: z.string().min(1, "Message is required").max(5000),
  honeypot: z.string().optional(),
  formLoadedAt: z.number().optional(),
});

// Admin-only mutation shape.
export const supportServiceUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  notes: z.string().max(5000).optional(),
});

export type SupportServiceCreateInput = z.infer<typeof supportServiceCreateSchema>;
export type SupportServiceUpdateInput = z.infer<typeof supportServiceUpdateSchema>;
