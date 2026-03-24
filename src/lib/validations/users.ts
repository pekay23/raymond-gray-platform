import { z } from "zod";
import { passwordSchema } from "./auth";

export const adminUserCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(200),
  email: z.string().email("Invalid email address").max(320),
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

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
