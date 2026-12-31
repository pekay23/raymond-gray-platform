import { test, expect } from "vitest";
import { bookingTrackingToken, verifyBookingTrackingToken } from "@/server/services/vehicle-booking-tracking";

test("tracking tokens are scoped and reject non-ASCII input safely", () => {
  const previous = process.env.BOOKING_TRACKING_SECRET;
  process.env.BOOKING_TRACKING_SECRET = "synthetic-tracking-test-secret-123456789";
  try {
    const token = bookingTrackingToken("RGV-00001", "request-1")!;
    expect(verifyBookingTrackingToken("RGV-00001", "request-1", token)).toBe(true);
    expect(verifyBookingTrackingToken("RGV-00002", "request-1", token)).toBe(false);
    expect(verifyBookingTrackingToken("RGV-00001", "request-1", "é".repeat(token.length))).toBe(false);
  } finally {
    if (previous === undefined) delete process.env.BOOKING_TRACKING_SECRET;
    else process.env.BOOKING_TRACKING_SECRET = previous;
  }
});
