-- CreateEnum
CREATE TYPE "SupportRequestStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateTable
CREATE TABLE "SupportServiceRequest" (
    "id" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "sourceDomain" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "serviceType" TEXT,
    "message" TEXT NOT NULL,
    "status" "SupportRequestStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,

    CONSTRAINT "SupportServiceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupportServiceRequest_ref_key" ON "SupportServiceRequest"("ref");

-- CreateIndex
CREATE INDEX "SupportServiceRequest_status_idx" ON "SupportServiceRequest"("status");

-- CreateIndex
CREATE INDEX "SupportServiceRequest_email_idx" ON "SupportServiceRequest"("email");

-- CreateIndex
CREATE INDEX "SupportServiceRequest_sourceDomain_idx" ON "SupportServiceRequest"("sourceDomain");

-- CreateIndex
CREATE INDEX "SupportServiceRequest_createdAt_idx" ON "SupportServiceRequest"("createdAt");

-- CreateIndex
CREATE INDEX "SupportServiceRequest_ref_idx" ON "SupportServiceRequest"("ref");
