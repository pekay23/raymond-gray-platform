-- AlterTable
ALTER TABLE "Inquiry" ADD COLUMN     "approvedAmount" DOUBLE PRECISION,
ADD COLUMN     "invoiceNo" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "paymentStatus" TEXT,
ADD COLUMN     "quotedAmount" DOUBLE PRECISION;
