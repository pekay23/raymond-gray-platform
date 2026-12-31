// Run only against an isolated, pre-migrated PostgreSQL fixture.
export {};
const url = new URL(process.env.DATABASE_URL || "invalid:");
if (url.hostname !== "127.0.0.1" || url.pathname !== "/rg_booking_fixture" ||
    process.env.SECONDARY_DATABASE_URL || process.env.RG_BOOKING_FIXTURE !== "1") {
  throw new Error("An explicit isolated rg_booking_fixture database is required");
}
const { persistVehicleBooking } = await import("../src/server/services/vehicle-booking-intake");
const { deliverVehicleBookings } = await import("../src/server/services/vehicle-booking-delivery");
const { prisma } = await import("../src/lib/prisma");
const { createHash, createHmac } = await import("node:crypto");
process.env.BOOKING_RATE_LIMIT_SECRET = "synthetic-fixture-rate-limit-secret";
const { allowVehicleBookingRequest, expireVehicleBookingRateLimits } = await import("../src/server/services/vehicle-booking-rate-limit");
const input = { clientRequestId: crypto.randomUUID(), journey: "roadside" as const,
  fullName: "Fixture Customer", whatsappNumber: "+233551234567", vehicleMake: "Test",
  vehicleModel: "Model", regNumber: "TEST-1", location: "Test", description: "Synthetic",
  servicePackage: "A2" as const, attendance: "on_site", mobility: "immobilised",
  requestedRecovery: true, recoveryDestination: "Fixture destination", payerType: "insurer",
  payerName: "Fixture payer", claimReference: "Fixture claim", preferredDate: "2027-01-01",
  preferredTime: "09:30", diagnosticEquipmentRequested: true, incidentType: "collision",
  consent: true as const, formLoadedAt: Date.now() - 5000 };
const originalFetch = globalThis.fetch;
try {
  const rateRequest = new Request("https://fixture.invalid", { headers: { "x-real-ip": "fixture-rate-client" } });
  const allowed = await Promise.all(Array.from({ length: 8 }, () => allowVehicleBookingRequest(rateRequest, "submit", 5)));
  if (allowed.filter(Boolean).length !== 5 || !await allowVehicleBookingRequest(rateRequest, "track", 10))
    throw new Error("Distributed rate limit mismatch");
  process.env.VEHICLE_SERVICES_FORWARD_HMAC_SECRET = "synthetic-forward-secret-at-least-32-characters";
  const signedBody = JSON.stringify({ synthetic: true });
  const signedIp = "192.0.2.1";
  const signedTime = new Date().toISOString();
  const signedDigest = createHash("sha256").update(signedBody).digest("hex");
  const signedSignature = createHmac("sha256", process.env.VEHICLE_SERVICES_FORWARD_HMAC_SECRET)
    .update(["POST", "/api/vehicle-bookings", signedTime, signedIp, signedDigest].join("\n")).digest("hex");
  const forwarded = (body: string) => new Request("https://fixture.invalid/api/vehicle-bookings", {
    method: "POST", body, headers: { "x-real-ip": "fixture-rate-client", "x-vehicle-client-ip": signedIp,
      "x-vehicle-forward-timestamp": signedTime, "x-vehicle-forward-signature": signedSignature },
  });
  if (!await allowVehicleBookingRequest(forwarded(signedBody), "submit", 5) ||
      await allowVehicleBookingRequest(forwarded("tampered"), "submit", 5))
    throw new Error("Forwarded IP signature binding failed");
  await expireVehicleBookingRateLimits();
  const [first, replay] = await Promise.all([persistVehicleBooking(input), persistVehicleBooking(input)]);
  if (first.booking.jobId !== replay.booking.jobId) throw new Error("Replay mismatch");
  if (await prisma.vehicleBookingTransfer.count({ where: { bookingId: first.booking.id } }) !== 1) throw new Error("Duplicate outbox");
  let conflict = false;
  try { await persistVehicleBooking({ ...input, description: "Changed" }); } catch { conflict = true; }
  if (!conflict) throw new Error("Missing conflict");
  // Only run delivery against a fresh fixture with no other pending records.
  process.env.VMMS_INTAKE_ORIGIN = "https://vmms.fixture.invalid";
  process.env.PLATFORM_BOOKING_KEY_ID = "fixture";
  process.env.PLATFORM_BOOKING_HMAC_SECRET = "synthetic-only";
  let calls = 0;
  globalThis.fetch = (async (_url, init) => {
    const headers = new Headers(init?.headers);
    const raw = Buffer.from(JSON.parse(String(init?.body)).payloadBase64, "base64");
    const digest = createHash("sha256").update(raw).digest("hex");
    const signature = createHmac("sha256", "synthetic-only").update(["POST",
      "/api/v1/integrations/platform/vehicle-bookings", headers.get("x-platform-timestamp"),
      headers.get("x-platform-delivery-id"), digest].join("\n")).digest("hex");
    if (signature !== headers.get("x-platform-signature")) throw new Error("Signature mismatch");
    if (++calls === 1) return new Response(null, { status: 503 });
    return Response.json({ requestId: crypto.randomUUID(), bookingReference: first.booking.jobId, revision: 1, outcome: "created" });
  }) as typeof fetch;
  await deliverVehicleBookings();
  const transfer = await prisma.vehicleBookingTransfer.findUniqueOrThrow({ where: { bookingId: first.booking.id } });
  const payload = transfer.payload as Record<string, unknown>;
  if (payload.reportedServicePackage !== "A2" || payload.reportedAttendance !== "on_site" ||
      payload.reportedRecoveryRequested !== true || payload.reportedRecoveryDestination !== "Fixture destination" ||
      payload.reportedPayerType !== "insurer" || payload.reportedPayerName !== "Fixture payer" ||
      payload.reportedClaimReference !== "Fixture claim" || payload.reportedPreferredDate !== "2027-01-01" ||
      payload.reportedPreferredTime !== "09:30" || payload.reportedDiagnosticEquipmentRequested !== true ||
      payload.reportedIncidentType !== "collision" || payload.reportedMobility !== "immobile")
    throw new Error("Structured VMMS mapping mismatch");
  if (transfer.state !== "RETRY") throw new Error("Missing retry");
  await prisma.vehicleBookingTransfer.update({ where: { id: transfer.id }, data: { nextAttemptAt: new Date(0) } });
  await deliverVehicleBookings();
  if ((await prisma.vehicleBookingTransfer.findUniqueOrThrow({ where: { id: transfer.id } })).state !== "DELIVERED") throw new Error("Missing acknowledgement");
  await prisma.vehicleBookingTransfer.update({ where: { id: transfer.id }, data: { state: "REVIEW" } });
  process.env.VMMS_TRANSFER_REVIEW_KEY_ID = "fixture-review";
  process.env.VMMS_TRANSFER_REVIEW_HMAC_SECRET = "synthetic-review-secret-at-least-32-characters";
  process.env.VMMS_TRANSFER_REVIEW_SITE_ID = "fixture-site";
  const { POST } = await import("../src/app/api/internal/vehicle-booking-transfers/review/route");
  const reviewRequest = (siteId: string, valid = true) => {
    const raw = Buffer.from(JSON.stringify({ siteId, view: "all" }));
    const digest = createHash("sha256").update(raw).digest("hex");
    const timestamp = new Date().toISOString();
    const deliveryId = crypto.randomUUID();
    const signature = createHmac("sha256", process.env.VMMS_TRANSFER_REVIEW_HMAC_SECRET!)
      .update(["POST", "/api/internal/vehicle-booking-transfers/review", timestamp, deliveryId, digest].join("\n")).digest("hex");
    return new Request("https://fixture.invalid/api/internal/vehicle-booking-transfers/review", {
      method: "POST", headers: { "x-platform-key-id": "fixture-review", "x-platform-timestamp": timestamp,
        "x-platform-delivery-id": deliveryId, "x-platform-body-sha256": digest,
        "x-platform-signature": valid ? signature : "0".repeat(64) },
      body: JSON.stringify({ payloadBase64: raw.toString("base64") }),
    });
  };
  if ((await POST(reviewRequest("other-site"))).status !== 403 ||
      (await POST(reviewRequest("fixture-site", false))).status !== 403) throw new Error("Review access not denied");
  const review = await POST(reviewRequest("fixture-site"));
  const data = await review.json();
  if (review.status !== 200 || data.items[0]?.bookingReference !== first.booking.jobId ||
      data.items[0]?.duplicateAttempts !== 1 || await prisma.vehicleBookingReviewAccess.count() !== 1)
    throw new Error("Review result or audit mismatch");
  console.log("Concurrent replay, conflict, signed delivery, retry and scoped review passed");
} finally {
  globalThis.fetch = originalFetch;
  await prisma.$disconnect();
}
