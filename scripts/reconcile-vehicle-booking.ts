// Run with a separately provisioned operator database role. Dry run by default.
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "../src/lib/prisma";

const payloadSchema = z.object({
  sourceSystem: z.literal("raymond-gray-platform"),
  bookingId: z.string().min(1).max(160),
  bookingReference: z.string().regex(/^RGV-\d{5,12}$/),
  revision: z.literal(1),
  serviceKind: z.enum(["routine-service", "repair", "diagnostics", "roadside", "recovery", "inspection", "ev-hybrid", "workshop", "insurer-assessment"]),
  concern: z.string().min(1).max(4000),
  reportedContactName: z.string().min(1).max(160).nullable(),
  reportedContactPhone: z.string().min(1).max(80).nullable(),
  reportedVehicle: z.string().max(500).nullable(),
  reportedServicePackage: z.enum(["A1", "A2", "B1", "B2"]).nullable().optional(),
  reportedAttendance: z.string().max(160).nullable().optional(),
  reportedRecoveryRequested: z.boolean().nullable().optional(),
  reportedRecoveryDestination: z.string().max(500).nullable().optional(),
  reportedPayerType: z.string().max(80).nullable().optional(),
  reportedPayerName: z.string().max(500).nullable().optional(),
  reportedClaimReference: z.string().max(160).nullable().optional(),
  reportedPreferredDate: z.iso.date().nullable().optional(),
  reportedPreferredTime: z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/).nullable().optional(),
  reportedDiagnosticEquipmentRequested: z.boolean().nullable().optional(),
  reportedIncidentType: z.string().max(80).nullable().optional(),
  reportedVin: z.string().max(32).nullable().optional(),
  reportedYear: z.number().int().min(1886).max(2200).nullable().optional(),
  reportedPowertrain: z.string().max(80).nullable().optional(),
  reportedMileageKm: z.number().int().min(0).max(10000000).nullable().optional(),
  reportedMobility: z.enum(["mobile", "immobile", "unknown"]).nullable().optional(),
  reportedSafetyRisks: z.string().max(2000).nullable().optional(),
  reportedLocation: z.string().max(500).nullable().optional(),
  reportedPayer: z.string().max(500).nullable().optional(),
  reportedConsentReference: z.string().max(160).nullable().optional(),
  reportedConsentScope: z.string().max(500).nullable().optional(),
}).strict();
const instruction = z.object({
  bookingReference: z.string().regex(/^RGV-\d{5,12}$/),
  operatorId: z.string().min(1).max(160),
  evidenceReference: z.string().min(1).max(160),
  action: z.enum(["adopt_legacy", "requeue"]),
  payload: payloadSchema.optional(),
}).strict();

async function main() {
  const file = process.argv[2];
  if (!file || file.startsWith("--")) throw new Error("Supply a reviewed JSON instruction file");
  const input = instruction.parse(JSON.parse(await readFile(file, "utf8")));
  const apply = process.argv.includes("--apply");
  await prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(74829163)`;
    const booking = await tx.vehicleBooking.findUnique({
      where: { jobId: input.bookingReference }, include: { transfer: true },
    });
    if (!booking) throw new Error("Booking not found");
    if (input.action === "adopt_legacy") {
      if (booking.transfer || !input.payload || input.payload.bookingId !== booking.id ||
          input.payload.bookingReference !== booking.jobId) throw new Error("Legacy mapping does not match");
      if (apply) await tx.vehicleBookingTransfer.create({ data: {
        bookingId: booking.id, deliveryId: randomUUID(), payload: input.payload,
      } });
    } else {
      if (!booking.transfer || !["REVIEW", "RETRY"].includes(booking.transfer.state) ||
          (booking.transfer.leaseUntil && booking.transfer.leaseUntil > new Date())) throw new Error("Transfer is not eligible");
      if (apply) {
        const updated = await tx.vehicleBookingTransfer.updateMany({
          where: { id: booking.transfer.id, state: { in: ["REVIEW", "RETRY"] },
            OR: [{ leaseUntil: null }, { leaseUntil: { lt: new Date() } }] },
          data: { state: "PENDING", attempts: 0, nextAttemptAt: new Date(), lastError: null,
            leaseUntil: null, leaseToken: null },
        });
        if (updated.count !== 1) throw new Error("Transfer changed during review");
      }
    }
    if (apply) await tx.vehicleBookingReconciliation.create({ data: {
      bookingId: booking.id, operatorId: input.operatorId, action: input.action,
      evidenceReference: input.evidenceReference,
    } });
  });
  console.log(apply ? "Reconciliation recorded" : "Dry run valid; no changes made");
}
main().catch(() => { console.error("Reconciliation failed; inspect the reviewed input and database access"); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
