import { createHash, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { z } from "zod";
import type { vehicleBookingV2Schema } from "@/lib/validations/vehicle-bookings";
import type { Prisma } from "@prisma/client";

type Input = z.infer<typeof vehicleBookingV2Schema>;
export class BookingConflict extends Error {}

export function buildPlatformBookingPayload(bookingId: string, jobId: string, facts: Omit<Input, "clientRequestId" | "honeypot" | "formLoadedAt">, clientRequestId: string) {
  const serviceKind = ({ service: "routine-service", repair: "repair", roadside: "roadside",
    recovery: "recovery", diagnostics: "diagnostics", assessment: "insurer-assessment" } as const)[facts.journey];
  const year = Number(facts.vehicleYear);
  return {
    sourceSystem: "raymond-gray-platform", bookingId, bookingReference: jobId, revision: 1,
    serviceKind, concern: facts.description, reportedContactName: facts.fullName,
    reportedContactPhone: facts.whatsappNumber, reportedVehicle: [facts.vehicleMake, facts.vehicleModel, facts.regNumber].join(" "),
    reportedVin: facts.vin || null, reportedYear: year || null, reportedPowertrain: facts.powertrain || null,
    reportedServicePackage: facts.servicePackage || null, reportedAttendance: facts.attendance || null,
    reportedRecoveryRequested: facts.requestedRecovery ?? null,
    reportedRecoveryDestination: facts.recoveryDestination || null,
    reportedPayerType: facts.payerType || null, reportedPayerName: facts.payerName || null,
    reportedClaimReference: facts.claimReference || null, reportedPreferredDate: facts.preferredDate || null,
    reportedPreferredTime: facts.preferredTime || null,
    reportedDiagnosticEquipmentRequested: facts.diagnosticEquipmentRequested ?? null,
    reportedIncidentType: facts.incidentType || null,
    reportedMileageKm: facts.mileage ? Number(facts.mileage) : null,
    reportedMobility: facts.mobility === "drivable" ? "mobile" :
      facts.mobility === "immobilised" ? "immobile" : "unknown",
    reportedSafetyRisks: facts.safetyConcerns || null,
    reportedLocation: facts.location || null,
    reportedPayer: [facts.payerType, facts.payerName, facts.claimReference].filter(Boolean).join(" / ").slice(0, 500) || null,
    reportedConsentReference: clientRequestId, reportedConsentScope: "Public enquiry submission only",
  };
}

export async function allocateVehicleReference(tx: Prisma.TransactionClient) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(74829163)`;
  const refs = await tx.$queryRaw<Array<{ max: bigint | null }>>`
    SELECT max(substring("jobId" from 5)::bigint) AS max FROM "VehicleBooking"
    WHERE "jobId" ~ '^RGV-[0-9]{5,12}$'`;
  return `RGV-${String((refs[0]?.max ?? BigInt(0)) + BigInt(1)).padStart(5, "0")}`;
}

export async function persistVehicleBooking(input: Input) {
  const { clientRequestId, honeypot, formLoadedAt, ...facts } = input;
  const digest = createHash("sha256").update(JSON.stringify(facts)).digest("hex");
  return prisma.$transaction(async tx => {
    // Serialize reference allocation and request replay across runtime instances.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(74829163)`;
    const existing = await tx.vehicleBooking.findUnique({ where: { clientRequestId }, include: { transfer: true } });
    if (existing) {
      if (existing.requestDigest !== digest) throw new BookingConflict("Request ID was used for different details");
      if (existing.transfer) await tx.vehicleBookingTransfer.update({
        where: { bookingId: existing.id }, data: { replayCount: { increment: 1 } },
      });
      return { booking: existing, transferState: existing.transfer?.state ?? "PENDING" };
    }
    if (honeypot || !formLoadedAt || formLoadedAt > Date.now() || Date.now() - formLoadedAt < 3000) {
      throw new BookingConflict("Please complete the booking form before submitting");
    }
    const jobId = await allocateVehicleReference(tx);
    const booking = await tx.vehicleBooking.create({ data: {
      jobId, clientRequestId, requestDigest: digest, reportedFacts: facts,
      fullName: facts.fullName, whatsappNumber: facts.whatsappNumber, email: facts.email || null,
      location: facts.location, vehicleMake: facts.vehicleMake, vehicleModel: facts.vehicleModel,
      regNumber: facts.regNumber.toUpperCase(), odometer: facts.mileage || null,
      serviceType: facts.journey === "service" && facts.servicePackage ? facts.servicePackage : facts.journey,
      description: facts.description, preferredDate: facts.preferredDate || null,
      bookingOption: facts.attendance || null, photoUrls: [],
    } });
    await tx.vehicleBookingTransfer.create({ data: {
      bookingId: booking.id, deliveryId: randomUUID(),
      payload: buildPlatformBookingPayload(booking.id, jobId, facts, clientRequestId),
    } });
    return { booking, transferState: "PENDING" };
  });
}
