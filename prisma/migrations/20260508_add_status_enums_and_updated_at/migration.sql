-- CreateEnum: InquiryStatus
CREATE TYPE "public"."InquiryStatus" AS ENUM ('PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED');

-- CreateEnum: VehicleBookingStatus
CREATE TYPE "public"."VehicleBookingStatus" AS ENUM ('NEW', 'BOOKED', 'QUOTED', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'INVOICED', 'PAID');

-- Step 1: Add updatedAt with a default for existing rows
ALTER TABLE "public"."Inquiry" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Step 2: Backfill updatedAt with createdAt for existing rows
UPDATE "public"."Inquiry" SET "updatedAt" = "createdAt";

-- Step 3: Convert Inquiry.status from String to InquiryStatus enum
ALTER TABLE "public"."Inquiry"
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "public"."InquiryStatus" USING "status"::"public"."InquiryStatus",
  ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- Step 4: Convert VehicleBooking.status from String to VehicleBookingStatus enum
ALTER TABLE "public"."VehicleBooking"
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "public"."VehicleBookingStatus" USING "status"::"public"."VehicleBookingStatus",
  ALTER COLUMN "status" SET DEFAULT 'NEW';
