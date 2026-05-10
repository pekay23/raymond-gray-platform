-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('ADMIN', 'TECHNICIAN', 'CLIENT');

-- CreateTable
CREATE TABLE "public"."Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ArrivalConfirmation" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "workOrder" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'CONFIRMED',

    CONSTRAINT "ArrivalConfirmation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DiscoveryReport" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "authorId" TEXT NOT NULL,
    "clientId" TEXT,
    "meetingDate" TIMESTAMP(3) NOT NULL,
    "contactPerson" TEXT,
    "meetingLocation" TEXT,
    "platform" TEXT,
    "rgAttendees" TEXT[],
    "opportunityType" TEXT,
    "sitesDiscussed" INTEGER,
    "clientObjectives" TEXT,
    "painPoints" TEXT,
    "portfolioSnapshot" JSONB,
    "handoverDocsAvailable" BOOLEAN,
    "dlpPeriod" TEXT,
    "keyOEMWarranties" TEXT,
    "snagListKnown" BOOLEAN,
    "asBuiltDrawings" BOOLEAN,
    "complianceReqs" TEXT,
    "servicesRequired" TEXT[],
    "otherServices" TEXT,
    "responseTimes" TEXT,
    "reportingFrequency" TEXT,
    "requiredKPIs" TEXT,
    "approvalThresholds" TEXT,
    "communicationChannels" TEXT,
    "preferredModel" TEXT,
    "budgetConstraints" TEXT,
    "contractTerm" TEXT,
    "startDate" TEXT,
    "decisionTimeline" TEXT,
    "nextSteps" JSONB,
    "additionalNotes" TEXT,
    "preparedBy" TEXT,
    "signature" TEXT,

    CONSTRAINT "DiscoveryReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Inquiry" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "completedAt" TIMESTAMP(3),
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "startCode" TEXT,
    "startedAt" TIMESTAMP(3),
    "technicianId" TEXT,
    "endCode" TEXT,
    "address" TEXT,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT,
    "link" TEXT,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PasswordResetToken" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ThemeConfig" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "themeData" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThemeConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" TIMESTAMP(3),
    "image" TEXT,
    "role" "public"."Role" NOT NULL DEFAULT 'CLIENT',
    "password" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VehicleBooking" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "fullName" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "email" TEXT,
    "location" TEXT NOT NULL,
    "vehicleMake" TEXT NOT NULL,
    "vehicleModel" TEXT NOT NULL,
    "regNumber" TEXT NOT NULL,
    "odometer" TEXT,
    "serviceType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "preferredDate" TEXT,
    "photoUrls" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "technicianId" TEXT,
    "quotedAmount" DOUBLE PRECISION,
    "approvedAmount" DOUBLE PRECISION,
    "invoiceNo" TEXT,
    "paymentStatus" TEXT,
    "notes" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "bookingOption" TEXT,

    CONSTRAINT "VehicleBooking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "public"."Account"("provider" ASC, "providerAccountId" ASC);

-- CreateIndex
CREATE INDEX "Inquiry_createdAt_idx" ON "public"."Inquiry"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "Inquiry_email_idx" ON "public"."Inquiry"("email" ASC);

-- CreateIndex
CREATE INDEX "Inquiry_status_idx" ON "public"."Inquiry"("status" ASC);

-- CreateIndex
CREATE INDEX "Inquiry_technicianId_idx" ON "public"."Inquiry"("technicianId" ASC);

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "public"."Notification"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "Notification_read_idx" ON "public"."Notification"("read" ASC);

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "public"."Notification"("userId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_identifier_token_key" ON "public"."PasswordResetToken"("identifier" ASC, "token" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_token_key" ON "public"."PasswordResetToken"("token" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "public"."Session"("sessionToken" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email" ASC);

-- CreateIndex
CREATE INDEX "VehicleBooking_createdAt_idx" ON "public"."VehicleBooking"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "VehicleBooking_jobId_idx" ON "public"."VehicleBooking"("jobId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "VehicleBooking_jobId_key" ON "public"."VehicleBooking"("jobId" ASC);

-- CreateIndex
CREATE INDEX "VehicleBooking_regNumber_idx" ON "public"."VehicleBooking"("regNumber" ASC);

-- CreateIndex
CREATE INDEX "VehicleBooking_status_idx" ON "public"."VehicleBooking"("status" ASC);

-- CreateIndex
CREATE INDEX "VehicleBooking_technicianId_idx" ON "public"."VehicleBooking"("technicianId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "public"."VerificationToken"("identifier" ASC, "token" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "public"."VerificationToken"("token" ASC);

-- AddForeignKey
ALTER TABLE "public"."Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DiscoveryReport" ADD CONSTRAINT "DiscoveryReport_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DiscoveryReport" ADD CONSTRAINT "DiscoveryReport_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Inquiry" ADD CONSTRAINT "Inquiry_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VehicleBooking" ADD CONSTRAINT "VehicleBooking_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
