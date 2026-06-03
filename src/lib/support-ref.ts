import { prisma } from "@/lib/prisma";

/**
 * Generate a sequential support reference like "RGS-00001".
 * Mirrors lib/job-id.ts (vehicle bookings) — finds the highest existing ref
 * and increments. Zero-padded so lexicographic ordering stays numeric.
 */
export async function generateSupportRef(): Promise<string> {
  const last = await prisma.supportServiceRequest.findFirst({
    orderBy: { ref: "desc" },
    select: { ref: true },
  });

  let nextId = 1;
  if (last && last.ref.startsWith("RGS-")) {
    const lastNumber = parseInt(last.ref.replace("RGS-", ""), 10);
    if (!isNaN(lastNumber)) {
      nextId = lastNumber + 1;
    }
  }

  return `RGS-${String(nextId).padStart(5, "0")}`;
}
