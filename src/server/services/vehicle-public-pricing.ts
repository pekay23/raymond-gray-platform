import { createHash, createHmac, randomUUID } from "node:crypto";
import { z } from "zod";

const money = z.string().regex(/^(0|[1-9][0-9]{0,17})$/);
const rate = z.object({
  versionId: z.string().uuid(),
  service: z.enum(["routine-service", "repair-callout", "roadside-callout"]),
  currency: z.string().regex(/^[A-Z]{3}$/),
  attendanceMinor: money, includedMinutes: z.number().int().min(0).max(1440),
  hourlyMinor: money, diagnosticMinor: money,
  effectiveFrom: z.iso.datetime({ offset: true }), effectiveUntil: z.iso.datetime({ offset: true }).nullable(),
}).strict();
const responseSchema = z.object({ available: z.boolean(), rates: z.array(rate).max(100) }).strict();

export async function readPublishedVehiclePricing() {
  const origin = process.env.VMMS_INTAKE_ORIGIN;
  const keyId = process.env.PLATFORM_BOOKING_KEY_ID;
  const secret = process.env.PLATFORM_BOOKING_HMAC_SECRET;
  if (!origin || !keyId || !secret || secret.length < 32) return null;
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || url.origin !== origin || url.username || url.password) return null;
    const path = "/api/v1/integrations/platform/vehicle-bookings/pricing";
    const raw = Buffer.from("{}");
    const digest = createHash("sha256").update(raw).digest("hex");
    const timestamp = new Date().toISOString();
    const deliveryId = randomUUID();
    const signature = createHmac("sha256", secret)
      .update(["POST", path, timestamp, deliveryId, digest].join("\n")).digest("hex");
    const response = await fetch(origin + path, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
      headers: { "content-type": "application/json", "x-platform-key-id": keyId,
        "x-platform-timestamp": timestamp, "x-platform-delivery-id": deliveryId,
        "x-platform-body-sha256": digest, "x-platform-signature": signature },
      body: JSON.stringify({ payloadBase64: raw.toString("base64") }),
    });
    if (!response.ok) return null;
    const parsed = responseSchema.safeParse(await response.json());
    return parsed.success && parsed.data.available && parsed.data.rates.length ? parsed.data : null;
  } catch { return null; }
}
