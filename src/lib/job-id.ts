import { prisma } from "@/lib/prisma";

/**
 * Generate a sequential JobID like "RGV-00001"
 * Counts existing VehicleBooking records and increments.
 */
export async function generateJobId(): Promise<string> {
  // Find the record with the highest Job ID
  const lastBooking = await prisma.vehicleBooking.findFirst({
    orderBy: { jobId: "desc" },
    select: { jobId: true },
  });

  let nextId = 1;

  if (lastBooking && lastBooking.jobId.startsWith("RGV-")) {
    const lastNumber = parseInt(lastBooking.jobId.replace("RGV-", ""), 10);
    if (!isNaN(lastNumber)) {
      nextId = lastNumber + 1;
    }
  }

  return `RGV-${String(nextId).padStart(5, "0")}`;
}
