ALTER TABLE "VehicleBooking" ADD COLUMN "clientRequestId" TEXT,
  ADD COLUMN "requestDigest" TEXT, ADD COLUMN "reportedFacts" JSONB;
CREATE UNIQUE INDEX "VehicleBooking_clientRequestId_key" ON "VehicleBooking"("clientRequestId");
CREATE TABLE "VehicleBookingTransfer" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "deliveryId" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "replayCount" INTEGER NOT NULL DEFAULT 0,
  "lastAttemptAt" TIMESTAMP(3),
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "leaseUntil" TIMESTAMP(3),
  "leaseToken" TEXT,
  "vmmsRequestId" TEXT,
  "lastError" TEXT,
  "deliveredAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "VehicleBookingTransfer_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VehicleBookingTransfer_bookingId_fkey" FOREIGN KEY ("bookingId")
    REFERENCES "VehicleBooking"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "VehicleBookingTransfer_bookingId_key" ON "VehicleBookingTransfer"("bookingId");
CREATE UNIQUE INDEX "VehicleBookingTransfer_deliveryId_key" ON "VehicleBookingTransfer"("deliveryId");
CREATE INDEX "VehicleBookingTransfer_state_nextAttemptAt_idx" ON "VehicleBookingTransfer"("state","nextAttemptAt");
ALTER TABLE "VehicleBookingTransfer" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "VehicleBookingReviewAccess" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "siteId" TEXT NOT NULL,
  "keyId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "VehicleBookingReviewAccess" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "VehicleBookingRateLimit" (
  "key" TEXT NOT NULL PRIMARY KEY,
  "count" INTEGER NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "VehicleBookingRateLimit_expiresAt_idx" ON "VehicleBookingRateLimit"("expiresAt");
ALTER TABLE "VehicleBookingRateLimit" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "VehicleBookingReconciliation" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "bookingId" TEXT NOT NULL,
  "operatorId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "evidenceReference" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "VehicleBookingReconciliation_bookingId_createdAt_idx" ON "VehicleBookingReconciliation"("bookingId","createdAt");
ALTER TABLE "VehicleBookingReconciliation" ENABLE ROW LEVEL SECURITY;
