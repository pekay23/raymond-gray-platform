import { z } from "zod";
import { passwordSchema } from "./auth";

export const adminUserCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(200),
  email: z.string().email("Invalid email address").max(320),
  password: passwordSchema,
  role: z.enum(["CLIENT", "TECHNICIAN", "STAFF", "ADMIN", "SUPER_ADMIN"]),
  status: z.enum(["PENDING", "APPROVED", "SUSPENDED"]).optional(),
  specialty: z.string().max(100).nullable().optional(),
  staffDepartment: z.string().max(50).nullable().optional(),
});

export const adminUserUpdateSchema = z.object({
  id: z.string().min(1, "User ID is required"),
  displayId: z.string().regex(/^RGUS-\d{5}$/, "Must be format RGUS-XXXXX").nullable().optional(),
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: passwordSchema.optional(),
  role: z.enum(["CLIENT", "TECHNICIAN", "STAFF", "ADMIN", "SUPER_ADMIN"]).optional(),
  status: z.enum(["PENDING", "APPROVED", "SUSPENDED"]).optional(),
  specialty: z.string().max(100).nullable().optional(),
  image: z.string().url().or(z.literal("")).nullable().optional(),
  companyId: z.string().nullable().optional(),
  baseFacilityId: z.string().nullable().optional(),
  staffDepartment: z.string().max(50).nullable().optional(),
});

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
