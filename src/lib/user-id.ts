import { prisma } from "@/lib/prisma";

/**
 * Generate a sequential user display ID like "RGUS-00001"
 * Finds the highest existing displayId and increments.
 * Safe to call in transactions — uses findFirst ordered by displayId desc.
 */
export async function generateUserDisplayId(): Promise<string> {
  const lastUser = await prisma.user.findFirst({
    where: { displayId: { startsWith: "RGUS-" } },
    orderBy: { displayId: "desc" },
    select: { displayId: true },
  });

  let nextId = 1;

  if (lastUser?.displayId) {
    const lastNumber = parseInt(lastUser.displayId.replace("RGUS-", ""), 10);
    if (!isNaN(lastNumber)) {
      nextId = lastNumber + 1;
    }
  }

  return `RGUS-${String(nextId).padStart(5, "0")}`;
}