import { prisma } from "@/lib/prisma";

/**
 * Generate a sequential JobID like "RGV-00001"
 * Counts existing VehicleBooking records and increments.
 */
export async function generateJobId(): Promise<string> {
  const count = await prisma.vehicleBooking.count();
  const nextId = count + 1;
  return `RGV-${String(nextId).padStart(5, "0")}`;
}
