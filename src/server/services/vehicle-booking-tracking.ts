import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export function bookingTrackingToken(reference: string, requestId: string): string | null {
  const secret = process.env.BOOKING_TRACKING_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(`vehicle-tracking:v1:${reference}:${requestId}`).digest("base64url");
}

export function verifyBookingTrackingToken(reference: string, requestId: string, token: string) {
  const expected = bookingTrackingToken(reference, requestId);
  return Boolean(expected && /^[A-Za-z0-9_-]+$/.test(token) && token.length === expected.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(token)));
}

const statusSchema = z.object({
  bookingReference: z.string(), status: z.enum(["open", "converted", "closed"]),
  version: z.number().int().positive(), pricing: z.object({ state: z.literal("unavailable") }),
});

export async function readVmmsBookingStatus(bookingId: string, bookingReference: string) {
  const origin = process.env.VMMS_INTAKE_ORIGIN;
  const keyId = process.env.PLATFORM_BOOKING_KEY_ID;
  const secret = process.env.PLATFORM_BOOKING_HMAC_SECRET;
  if (!origin || !keyId || !secret) return null;
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin || url.username || url.password) return null;
  const path = "/api/v1/integrations/platform/vehicle-bookings/tracking";
  const raw = Buffer.from(JSON.stringify({ bookingId, bookingReference }));
  const digest = createHash("sha256").update(raw).digest("hex");
  const timestamp = new Date().toISOString();
  const deliveryId = randomUUID();
  const signature = createHmac("sha256", secret).update(["POST", path, timestamp, deliveryId, digest].join("\n")).digest("hex");
  try {
    const response = await fetch(origin + path, { method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
      headers: { "content-type": "application/json", "x-platform-key-id": keyId, "x-platform-timestamp": timestamp,
        "x-platform-delivery-id": deliveryId, "x-platform-body-sha256": digest, "x-platform-signature": signature },
      body: JSON.stringify({ payloadBase64: raw.toString("base64") }) });
    if (!response.ok) return null;
    const result = statusSchema.safeParse(await response.json());
    return result.success && result.data.bookingReference === bookingReference ? result.data.status : null;
  } catch { return null; }
}
