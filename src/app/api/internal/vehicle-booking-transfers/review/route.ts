import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readBoundedJson } from "@/lib/read-bounded-json";

const path = "/api/internal/vehicle-booking-transfers/review";
const envelope = z.object({ payloadBase64: z.string().max(4096).regex(/^[A-Za-z0-9+/]+={0,2}$/) }).strict();
const query = z.object({
  siteId: z.string().min(1).max(160),
  cursor: z.string().regex(/^[A-Za-z0-9_-]{1,160}$/).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  view: z.enum(["failed", "all"]).optional(),
}).strict();
const uuid = z.string().uuid();
const headers = { "Cache-Control": "private, no-store" };
const reject = (status: number) => NextResponse.json({ error: "Access could not be verified" }, { status, headers });

export async function POST(request: Request) {
  const keyId = process.env.VMMS_TRANSFER_REVIEW_KEY_ID;
  const secret = process.env.VMMS_TRANSFER_REVIEW_HMAC_SECRET;
  const siteId = process.env.VMMS_TRANSFER_REVIEW_SITE_ID;
  if (!keyId || !secret || secret.length < 32 || !siteId) return reject(503);
  const timestamp = request.headers.get("x-platform-timestamp") ?? "";
  const deliveryId = request.headers.get("x-platform-delivery-id") ?? "";
  const digest = request.headers.get("x-platform-body-sha256") ?? "";
  const signature = request.headers.get("x-platform-signature") ?? "";
  const time = Date.parse(timestamp);
  if (request.headers.get("x-platform-key-id") !== keyId || !Number.isFinite(time) ||
      Math.abs(Date.now() - time) > 300000 || !uuid.safeParse(deliveryId).success ||
      !/^[a-f0-9]{64}$/.test(digest) || !/^[a-f0-9]{64}$/.test(signature)) return reject(403);
  let raw: Buffer;
  try {
    const body = envelope.parse(await readBoundedJson(request, 8192));
    raw = Buffer.from(body.payloadBase64, "base64");
  } catch { return reject(400); }
  if (createHash("sha256").update(raw).digest("hex") !== digest) return reject(403);
  const expected = createHmac("sha256", secret).update(["POST", path, timestamp, deliveryId, digest].join("\n")).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return reject(403);
  let input: z.infer<typeof query>;
  try { input = query.parse(JSON.parse(raw.toString("utf8"))); } catch { return reject(400); }
  if (input.siteId !== siteId) return reject(403);
  const limit = input.limit ?? 50;
  try {
    const rows = await prisma.$transaction(async tx => {
      await tx.$executeRaw`INSERT INTO "VehicleBookingReviewAccess" ("id", "siteId", "keyId")
        VALUES (${randomUUID()}, ${siteId}, ${keyId})`;
      return tx.vehicleBooking.findMany({
        where: { ...(input.view === "all" ? {} : { transfer: { state: { in: ["RETRY", "REVIEW"] } } }),
          ...(input.cursor ? { id: { gt: input.cursor } } : {}) },
        orderBy: { id: "asc" }, take: limit + 1,
        select: { id: true, jobId: true, transfer: { select: {
          state: true, lastAttemptAt: true, replayCount: true,
        } } },
      });
    });
    return NextResponse.json({
      items: rows.slice(0, limit).map(row => ({
        bookingReference: row.jobId, revision: row.transfer ? 1 : 0, deliveryState: row.transfer?.state ?? "UNMATCHED",
        lastAttemptAt: row.transfer?.lastAttemptAt?.toISOString() ?? null,
        failureCategory: !row.transfer ? "legacy_unmatched" : row.transfer.state === "REVIEW" ? "review_required" :
          row.transfer.state === "RETRY" ? "delivery_failed" : null,
        duplicateAttempts: row.transfer?.replayCount ?? 0,
      })),
      nextCursor: rows.length > limit ? rows[limit - 1].id : null,
    }, { headers });
  } catch { return reject(503); }
}
