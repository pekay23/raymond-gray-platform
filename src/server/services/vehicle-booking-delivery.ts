import { createHash, createHmac, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

const path = "/api/v1/integrations/platform/vehicle-bookings";

export async function deliverVehicleBookings() {
  const origin = process.env.VMMS_INTAKE_ORIGIN;
  const keyId = process.env.PLATFORM_BOOKING_KEY_ID;
  const secret = process.env.PLATFORM_BOOKING_HMAC_SECRET;
  if (!origin || !keyId || !secret) return { configured: false, delivered: 0 };
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin || url.username || url.password) {
    throw new Error("Invalid VMMS intake origin");
  }
  const rows = await prisma.vehicleBookingTransfer.findMany({
    where: { state: { in: ["PENDING", "RETRY"] }, nextAttemptAt: { lte: new Date() },
      OR: [{ leaseUntil: null }, { leaseUntil: { lt: new Date() } }] },
    orderBy: { createdAt: "asc" }, take: 25,
  });
  let delivered = 0;
  for (const row of rows) {
    const leaseToken = randomUUID();
    const claim = await prisma.vehicleBookingTransfer.updateMany({
      where: { id: row.id, state: { in: ["PENDING", "RETRY"] },
        OR: [{ leaseUntil: null }, { leaseUntil: { lt: new Date() } }] },
      data: { leaseToken, leaseUntil: new Date(Date.now() + 120000), lastAttemptAt: new Date(), attempts: { increment: 1 } },
    });
    if (!claim.count) continue;
    try {
      const raw = Buffer.from(JSON.stringify(row.payload));
      const digest = createHash("sha256").update(raw).digest("hex");
      const timestamp = new Date().toISOString();
      const signature = createHmac("sha256", secret)
        .update(["POST", path, timestamp, row.deliveryId, digest].join("\n")).digest("hex");
      const response = await fetch(origin + path, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
        headers: { "content-type": "application/json", "x-platform-key-id": keyId,
          "x-platform-timestamp": timestamp, "x-platform-delivery-id": row.deliveryId,
          "x-platform-body-sha256": digest, "x-platform-signature": signature },
        body: JSON.stringify({ payloadBase64: raw.toString("base64") }),
      });
      if (!response.ok) throw new Error(response.status >= 400 && response.status < 500 && response.status !== 429 ? "REVIEW" : "RETRY");
      const result = await response.json() as { requestId?: string; bookingReference?: string; revision?: number; outcome?: string };
      const payload = row.payload as { bookingReference?: string; revision?: number };
      if (!result.requestId || result.bookingReference !== payload.bookingReference || result.revision !== payload.revision ||
          !["created", "already-applied", "updated", "needs-review"].includes(result.outcome || "")) throw new Error("RETRY");
      await prisma.vehicleBookingTransfer.updateMany({ where: { id: row.id, leaseToken },
        data: { state: result.outcome === "needs-review" ? "REVIEW" : "DELIVERED", vmmsRequestId: result.requestId,
          deliveredAt: new Date(), leaseToken: null, leaseUntil: null, lastError: null } });
      delivered++;
    } catch (error) {
      const review = error instanceof Error && error.message === "REVIEW" || row.attempts >= 9;
      await prisma.vehicleBookingTransfer.updateMany({ where: { id: row.id, leaseToken },
        data: { state: review ? "REVIEW" : "RETRY", lastError: review ? "DELIVERY_REQUIRES_REVIEW" : "DELIVERY_FAILED",
          nextAttemptAt: new Date(Date.now() + Math.min(3600000, 60000 * 2 ** Math.min(row.attempts, 6))),
          leaseToken: null, leaseUntil: null } });
    }
  }
  return { configured: true, delivered };
}
