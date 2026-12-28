# Vehicle booking integration

The public V2 schema is `vehicleBookingV2Schema` in `src/lib/validations/vehicle-bookings.ts`. Vehicle Services sends its form fields plus a UUID `clientRequestId` and millisecond `formLoadedAt` to POST `/api/vehicle-bookings`. The server returns `persisted`, `bookingReference`, `jobId`, `bookingStatus`, `vmmsTransferStatus` and a nullable `trackingToken`. Repeat the identical submission with the same ID after a lost response. Changed details with the same ID return 409. Invalid input returns 400 and rate limiting returns 429.

The sender maps the package, attendance, recovery request and destination, payer type and name, claim reference, preferred date and time, diagnostic request and incident type to the corresponding structured VMMS `reported*` fields. Mobility is mapped to mobile, immobile or unknown. All are customer reports pending staff verification.

Submission and tracking use a PostgreSQL-backed rate limit. Configure `BOOKING_RATE_LIMIT_SECRET` or the existing `NEXTAUTH_SECRET`. To preserve the customer IP through the Vehicle Services proxy, configure the same server-only `VEHICLE_SERVICES_FORWARD_HMAC_SECRET` on both services, with at least 32 characters. The proxy signs the method, exact upstream path, ISO timestamp, client IP and SHA-256 body digest, joined by newlines. It sends `x-vehicle-client-ip`, `x-vehicle-forward-timestamp` and `x-vehicle-forward-signature`. Unverified forwarded IPs are ignored on Cloudflare. The timestamp window is five minutes. The scheduled job removes expired counters.

The booking and delivery record commit together. Submissions without an ID are rejected. Historical bookings require review before backfill.

POST `/api/vehicle-bookings/track` accepts `bookingReference` and `trackingToken` and returns the reference, transfer status and `serviceRequestStatus` of open, converted, closed or null. Null means the VMMS read is unavailable or the booking has yet to transfer. Keep the token private. The token is signed with `BOOKING_TRACKING_SECRET` or the existing `NEXTAUTH_SECRET`. Rotating the signing secret invalidates existing tokens. Service request status does not establish technical release.

GET `/api/vehicle-bookings/pricing` reads explicitly published, effective VMMS tariffs through a signed server-to-server request. It returns 200 with `{available:true,rates:[...]}` or 503 with `{available:false,rates:[]}` when unavailable. Rates are base tariffs, not a customer quote. Each rate contains `versionId,service,currency,attendanceMinor,includedMinutes,hourlyMinor,diagnosticMinor,effectiveFrom,effectiveUntil`. Services are `routine-service`, `repair-callout` and `roadside-callout`. Amounts use decimal strings in minor units. The VMMS service identity needs the separate `platform.pricing.read` grant. The upstream signed POST path is `/api/v1/integrations/platform/vehicle-bookings/pricing` with a base64-encoded empty JSON object. No prices are seeded or published automatically.

## Delivery

Configure `VMMS_INTAKE_ORIGIN`, `PLATFORM_BOOKING_KEY_ID` and `PLATFORM_BOOKING_HMAC_SECRET` together with the corresponding VMMS service identity. The worker signs the exact payload bytes using the contract in the VMMS repository. The Cloudflare schedule runs delivery every minute. An authenticated internal cron route also supports the standard server runtime. Delivery retries use a stable ID and bounded backoff. Rejected or exhausted records enter REVIEW.

The additive migration requires review and application to the target database, including appropriate runtime grants and row security. No deployment or production migration has been performed.

The runtime grant template is `prisma/sql/vehicle-booking-transfer-runtime.sql`. Use the restricted platform server role when reviewing provisioning. Set the same HMAC key ID and secret on both services, configure the VMMS organisation, site and actor, and grant the actor the current intake and tracking capabilities. Keep secrets in the hosting secret store. Configure the tracking secret before activating the customer form. Verify the minute schedule and successful delivery in a staging environment first.

## Staff review and reconciliation

POST `/api/internal/vehicle-booking-transfers/review` uses the intake signature and base64 envelope format with the exact review path. Configure a separate `VMMS_TRANSFER_REVIEW_KEY_ID`, `VMMS_TRANSFER_REVIEW_HMAC_SECRET` (at least 32 characters) and `VMMS_TRANSFER_REVIEW_SITE_ID`. The signed payload is `{siteId,cursor?,limit?,view?}`; the site must match the configured site. Default view is `failed`; `all` also includes pending, delivered and unmatched historical bookings. Limit is 1–100, default 50.

The response is `{items,nextCursor}`. Each item contains `bookingReference,revision,deliveryState,lastAttemptAt,failureCategory,duplicateAttempts`. Unmatched records have revision 0. The next cursor is nullable. No customer details are returned. Successful reads are recorded in the platform audit table. The VMMS caller must enforce its own staff permissions and site mapping. This endpoint cannot mutate bookings.

An authorised database operator can review a JSON instruction with `bun scripts/reconcile-vehicle-booking.ts instruction.json`. This is a dry run. After verifying the evidence and operator identity, append `--apply` to record the action. The instruction contains `bookingReference,operatorId,evidenceReference,action`. For `adopt_legacy`, include the reviewed VMMS intake payload with the existing booking ID and reference; the script never invents consent or changes the reference. For `requeue`, only a failed transfer without an active lease can be requeued. Both actions write an audit record. Provision a separate restricted operator role with access to the booking, transfer and reconciliation tables; do not grant reconciliation writes to the public runtime role. Database access and the operator identity must be independently controlled and audited.

## Verification

Local PostgreSQL verification covered simultaneous replay, changed payload conflict, one outbox record, simulated outage and retry. The VMMS envelope validator and signature verifier accepted the stored payload. The fixture script is `scripts/verify-vehicle-booking-fixture.ts` and requires a fresh, isolated database named `rg_booking_fixture` on loopback with `RG_BOOKING_FIXTURE=1`. It sends no real requests.
