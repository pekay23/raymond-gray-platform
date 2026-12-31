-- Run after the additive migration with psql -v runtime_role=YOUR_PLATFORM_RUNTIME_ROLE.
-- The role must be the restricted server runtime role, never anon or authenticated.
GRANT SELECT, INSERT, UPDATE ON TABLE "VehicleBookingTransfer" TO :"runtime_role";
CREATE POLICY vehicle_booking_transfer_runtime ON "VehicleBookingTransfer"
  FOR ALL TO :"runtime_role" USING (true) WITH CHECK (true);
GRANT INSERT ON TABLE "VehicleBookingReviewAccess" TO :"runtime_role";
CREATE POLICY vehicle_booking_review_access_runtime ON "VehicleBookingReviewAccess"
  FOR INSERT TO :"runtime_role" WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "VehicleBookingRateLimit" TO :"runtime_role";
CREATE POLICY vehicle_booking_rate_limit_runtime ON "VehicleBookingRateLimit"
  FOR ALL TO :"runtime_role" USING (true) WITH CHECK (true);
-- Reconciliation is restricted to an operator role provisioned separately.
