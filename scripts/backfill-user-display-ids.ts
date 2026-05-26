/**
 * Backfill displayId for existing users that don't have one.
 * Generates sequential "RGUS-00001" style IDs.
 *
 *   bunx tsx scripts/backfill-user-display-ids.ts
 */
import { config } from "dotenv";
config();
config({ path: ".env.local", override: false });
import { prisma } from "../src/lib/prisma";
import { generateUserDisplayId } from "../src/lib/user-id";

async function main() {
  // Find users without a displayId
  const usersWithoutId = await prisma.user.findMany({
    where: { displayId: null },
    select: { id: true, name: true, email: true },
    orderBy: { id: "asc" },
  });

  if (usersWithoutId.length === 0) {
    console.log("✓ All users already have displayIds. Nothing to backfill.");
    return;
  }

  console.log(`→ Backfilling displayIds for ${usersWithoutId.length} users...\n`);

  for (const user of usersWithoutId) {
    const displayId = await generateUserDisplayId();
    await prisma.user.update({
      where: { id: user.id },
      data: { displayId },
    });
    console.log(`  ✓ ${user.email ?? user.name ?? user.id} → ${displayId}`);
  }

  console.log(`\n✓ Backfilled ${usersWithoutId.length} users.`);
}

main()
  .then(() => prisma.$disconnect())
  .then(() => process.exit(0))
  .catch(async (e) => {
    console.error("\n✗ Backfill failed:", e);
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  });