import { z } from "zod";

/** Validates value is a JSON-serializable object (not null, array, or primitive). */
const jsonObjectSchema = z.custom<Record<string, unknown>>(
  (val) => typeof val === "object" && val !== null && !Array.isArray(val),
  { message: "Must be a JSON object" }
);

export const discoveryReportSchema = z.object({
  clientEmail: z.string().email().optional().or(z.literal("")),
  meetingDate: z.string().min(1, "Meeting date is required"),
  contactPerson: z.string().max(200).optional(),
  meetingLocation: z.string().max(500).optional(),
  platform: z.string().max(200).optional(),
  rgAttendees: z.array(z.string()).optional(),
  opportunityType: z.string().optional(),
  sitesDiscussed: z.union([z.string(), z.number()]).optional(),
  clientObjectives: z.string().max(5000).optional(),
  painPoints: z.string().max(5000).optional(),
  portfolioSnapshot: jsonObjectSchema.optional(),
  handoverDocsAvailable: z.boolean().optional(),
  dlpPeriod: z.string().optional(),
  keyOEMWarranties: z.string().max(2000).optional(),
  snagListKnown: z.boolean().optional(),
  asBuiltDrawings: z.boolean().optional(),
  complianceReqs: z.string().max(2000).optional(),
  servicesRequired: z.array(z.string()).optional(),
  otherServices: z.string().max(2000).optional(),
  responseTimes: z.string().max(500).optional(),
  reportingFrequency: z.string().max(500).optional(),
  requiredKPIs: z.string().max(2000).optional(),
  approvalThresholds: z.string().max(1000).optional(),
  communicationChannels: z.string().max(500).optional(),
  preferredModel: z.string().max(500).optional(),
  budgetConstraints: z.string().max(1000).optional(),
  contractTerm: z.string().max(200).optional(),
  startDate: z.string().max(100).optional(),
  decisionTimeline: z.string().max(500).optional(),
  nextSteps: z.array(z.object({ action: z.string().max(500), owner: z.string().max(200).optional(), deadline: z.string().max(100).optional() }).passthrough()).optional(),
  additionalNotes: z.string().max(5000).optional(),
  preparedBy: z.string().max(200).optional(),
  signature: z.string().max(500).optional(),
});

export type DiscoveryReportInput = z.infer<typeof discoveryReportSchema>;
