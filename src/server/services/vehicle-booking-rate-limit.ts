import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { isCloudflareRuntime } from "@/lib/cloudflare-request-scope";
import { prisma } from "@/lib/prisma";
import { readBoundedBytes } from "@/lib/read-bounded-json";

async function verifiedForwardedIp(request: Request, scope: "submit" | "track") {
  const secret = process.env.VEHICLE_SERVICES_FORWARD_HMAC_SECRET;
  const ip = request.headers.get("x-vehicle-client-ip") ?? "";
  const timestamp = request.headers.get("x-vehicle-forward-timestamp") ?? "";
  const signature = request.headers.get("x-vehicle-forward-signature") ?? "";
  const time = Date.parse(timestamp);
  if (!secret || secret.length < 32 || !isIP(ip) || !Number.isFinite(time) ||
      Math.abs(Date.now() - time) > 300000 || !/^[a-f0-9]{64}$/.test(signature)) return null;
  try {
    const raw = await readBoundedBytes(request.clone(), scope === "submit" ? 65536 : 2048);
    const digest = createHash("sha256").update(raw).digest("hex");
    const path = scope === "submit" ? "/api/vehicle-bookings" : "/api/vehicle-bookings/track";
    const expected = createHmac("sha256", secret).update(["POST", path, timestamp, ip, digest].join("\n")).digest();
    return timingSafeEqual(expected, Buffer.from(signature, "hex")) ? ip : null;
  } catch { return null; }
}

export async function allowVehicleBookingRequest(request: Request, scope: "submit" | "track", limit: number) {
  const secret = process.env.BOOKING_RATE_LIMIT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("Booking rate limit is not configured");
  const forwarded = await verifiedForwardedIp(request, scope);
  const ip = forwarded ?? (isCloudflareRuntime() ? request.headers.get("cf-connecting-ip") :
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? request.headers.get("x-real-ip"));
  const key = scope + ":" + createHmac("sha256", secret).update(ip || "unknown").digest("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + 900000);
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "VehicleBookingRateLimit" ("key", "count", "expiresAt")
    VALUES (${key}, 1, ${expires})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "VehicleBookingRateLimit"."expiresAt" <= ${now} THEN 1
        ELSE LEAST("VehicleBookingRateLimit"."count" + 1, ${limit + 1}) END,
      "expiresAt" = CASE WHEN "VehicleBookingRateLimit"."expiresAt" <= ${now} THEN EXCLUDED."expiresAt"
        ELSE "VehicleBookingRateLimit"."expiresAt" END
    RETURNING "count"`;
  return rows[0].count <= limit;
}

export async function expireVehicleBookingRateLimits() {
  await prisma.$executeRaw`DELETE FROM "VehicleBookingRateLimit" WHERE "expiresAt" < ${new Date()}`;
}
