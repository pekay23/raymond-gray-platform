import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash, createHmac } from "node:crypto";
import { readPublishedVehiclePricing } from "@/server/services/vehicle-public-pricing";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("published vehicle tariffs", () => {
  it("authenticates the scoped upstream request and validates the published response", async () => {
    const secret = "synthetic-pricing-secret-at-least-32-characters";
    vi.stubEnv("VMMS_INTAKE_ORIGIN", "https://vmms.example.invalid");
    vi.stubEnv("PLATFORM_BOOKING_KEY_ID", "fixture");
    vi.stubEnv("PLATFORM_BOOKING_HMAC_SECRET", secret);
    const rate = { versionId: "11111111-1111-4111-8111-111111111111", service: "repair-callout",
      currency: "GHS", attendanceMinor: "40000", includedMinutes: 60, hourlyMinor: "30000",
      diagnosticMinor: "60000", effectiveFrom: "2026-01-01T00:00:00.000Z", effectiveUntil: null };
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      expect(url).toBe("https://vmms.example.invalid/api/v1/integrations/platform/vehicle-bookings/pricing");
      const headers = new Headers(init.headers), path = new URL(url).pathname;
      const raw = Buffer.from(JSON.parse(String(init.body)).payloadBase64, "base64");
      const digest = createHash("sha256").update(raw).digest("hex");
      expect(raw.toString()).toBe("{}");
      const sig = createHmac("sha256", secret).update(["POST", path, headers.get("x-platform-timestamp"),
        headers.get("x-platform-delivery-id"), digest].join("\n")).digest("hex");
      expect(headers.get("x-platform-signature")).toBe(sig);
      return Response.json({ available: true, rates: [rate] });
    }));
    expect(await readPublishedVehiclePricing()).toEqual({ available: true, rates: [rate] });
  });
  it("keeps pricing unavailable on invalid or failed upstream responses", async () => {
    vi.stubEnv("VMMS_INTAKE_ORIGIN", "https://vmms.example.invalid");
    vi.stubEnv("PLATFORM_BOOKING_KEY_ID", "fixture");
    vi.stubEnv("PLATFORM_BOOKING_HMAC_SECRET", "synthetic-pricing-secret-at-least-32-characters");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ available: true, rates: [{ private: "data" }] })));
    expect(await readPublishedVehiclePricing()).toBeNull();
  });
});
