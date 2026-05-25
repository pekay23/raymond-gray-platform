import { z } from "zod";

/* Companies (optional layer — individuals don't need one). */
export const companyCreateSchema = z.object({
  name: z.string().min(2).max(120),
  industry: z.string().max(80).optional().nullable(),
  status: z.enum(["PROSPECT", "ACTIVE", "INACTIVE"]).optional(),
  email: z.string().max(160).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
  logoUrl: z.string().max(500).optional().nullable(),
});
export const companyUpdateSchema = companyCreateSchema.partial();

/* Facilities / sites (belong to a company). */
export const facilityCreateSchema = z.object({
  companyId: z.string().min(1),
  name: z.string().min(2).max(120),
  type: z.string().max(60).optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
});
export const facilityUpdateSchema = facilityCreateSchema.partial();

/* Equipment / assets (company and/or facility, both optional). */
export const equipmentCreateSchema = z.object({
  name: z.string().min(2).max(140),
  companyId: z.string().optional().nullable(),
  facilityId: z.string().optional().nullable(),
  assetTag: z.string().max(80).optional().nullable(),
  serial: z.string().max(120).optional().nullable(),
  category: z.string().max(80).optional().nullable(),
  status: z.enum(["OPERATIONAL", "NEEDS_ATTENTION", "DOWN", "RETIRED"]).optional(),
  condition: z.string().max(120).optional().nullable(),
  location: z.string().max(140).optional().nullable(),
  installedAt: z.string().optional().nullable(),
  warrantyEnd: z.string().optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
});
export const equipmentUpdateSchema = equipmentCreateSchema.partial();

/* Tasks / work orders. */
export const taskCreateSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(8000).optional().nullable(),
  type: z.enum(["REACTIVE", "PLANNED", "INSPECTION", "INSTALLATION", "OTHER"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]).optional(),
  companyId: z.string().optional().nullable(),
  facilityId: z.string().optional().nullable(),
  equipmentId: z.string().optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});
export const taskUpdateSchema = taskCreateSchema.partial();

/* Skill categories (technician tagging). */
export const skillCreateSchema = z.object({
  name: z.string().min(1).max(60),
  color: z.string().max(20).optional().nullable(),
  description: z.string().max(300).optional().nullable(),
});
export const skillUpdateSchema = skillCreateSchema.partial();

/* Shifts / rota. */
export const shiftCreateSchema = z.object({
  technicianId: z.string().min(1),
  facilityId: z.string().optional().nullable(),
  title: z.string().max(120).optional().nullable(),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  status: z.enum(["SCHEDULED", "ACTIVE", "COMPLETED", "MISSED"]).optional(),
  notes: z.string().max(2000).optional().nullable(),
});
export const shiftUpdateSchema = shiftCreateSchema.partial();
