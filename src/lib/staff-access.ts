/**
 * Department-scoped access for STAFF users (plan decision #1).
 *
 * STAFF can reach the full estate-ops toolset, but filtered by their
 * `staffDepartment`. A Finance staffer sees billing/finance/reports; a
 * Maintenance/Operations staffer sees complaints, work orders, PM, dispatch,
 * assets. ADMIN / SUPER_ADMIN bypass all of this (full access).
 *
 * One central capability map drives both the nav (portal-config) and the
 * server-side guards (`requireStaffCapability`).
 */
import type { StaffDepartment } from "@/lib/types";

/** Granular capability keys gating estate-ops sections. */
export type Capability =
  | "estate" // estate dashboard, complaints register, AI report
  | "work-orders" // work order board
  | "pm" // preventive maintenance planning
  | "dispatch" // technician dispatch
  | "assets" // equipment / inventory / asset register
  | "finance" // billing, invoices, payment settings
  | "people" // users / HR / ID generation
  | "reports" // analytics & reports
  | "messages" // internal messaging (everyone)
  | "directory" // staff directory (everyone)
  | "id-card"; // own digital ID (everyone)

/** Capabilities every staff member always has. */
const BASE: Capability[] = ["messages", "directory", "id-card"];

/** Full estate-ops toolset (operations/maintenance staff + the default). */
const ESTATE_OPS: Capability[] = [
  "estate",
  "work-orders",
  "pm",
  "dispatch",
  "assets",
  "reports",
];

/**
 * department → capabilities (BASE is always merged in).
 * Unknown / unset departments fall back to the estate-ops toolset so general
 * staff can run operations; restrict the back-office departments explicitly.
 */
const DEPARTMENT_CAPABILITIES: Record<string, Capability[]> = {
  finance: ["finance", "reports"],
  hr: ["people"],
  legal: ["reports"],
  procurement: ["assets", "reports"],
  phone_ops: ["estate", "work-orders"], // intake + raise work orders
  other: [],
  // Forward-compatible: if these departments are added later they get estate ops.
  operations: ESTATE_OPS,
  maintenance: ESTATE_OPS,
};

/** The default capability set when a department isn't in the map. */
const DEFAULT_CAPABILITIES: Capability[] = ESTATE_OPS;

/** All capabilities a staff member with the given department has. */
export function staffCapabilities(department?: string | null): Set<Capability> {
  const key = (department || "").toLowerCase();
  const specific = key in DEPARTMENT_CAPABILITIES ? DEPARTMENT_CAPABILITIES[key] : DEFAULT_CAPABILITIES;
  return new Set<Capability>([...BASE, ...specific]);
}

/** True if a staff member (by department) has a capability. */
export function staffCan(department: string | null | undefined, capability: Capability): boolean {
  return staffCapabilities(department).has(capability);
}

/**
 * Role-aware check usable anywhere. ADMIN / SUPER_ADMIN always pass.
 * STAFF is gated by department; other roles never pass (they have their own portals).
 */
export function canAccess(
  role: string,
  department: string | null | undefined,
  capability: Capability
): boolean {
  if (role === "ADMIN" || role === "SUPER_ADMIN") return true;
  if (role === "STAFF") return staffCan(department, capability);
  return false;
}

/** Convenience for typing department values from the StaffDepartment enum. */
export type { StaffDepartment };
