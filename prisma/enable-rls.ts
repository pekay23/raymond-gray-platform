/**
 * Hardening: enable Row Level Security (deny-by-default) on all app tables so
 * Supabase's auto-generated REST/anon surface can't read them. Server-side
 * Prisma connects as the table owner (postgres), which bypasses RLS — so the
 * app keeps working. Granular policies get added when client-direct reads land.
 *
 *   bun prisma/enable-rls.ts
 */
import { config } from "dotenv";
config();
config({ path: ".env.local", override: false });
import { prisma } from "../src/lib/prisma";

const TABLES = [
  "User",
  "Account",
  "Session",
  "VerificationToken",
  "PasswordResetToken",
  "Inquiry",
  "VehicleBooking",
  "DiscoveryReport",
  "Notification",
  "ArrivalConfirmation",
  "ThemeConfig",
  "InventoryItem",
  "NewsUpdate",
  "Company",
  "Facility",
  "Equipment",
  "Task",
  "Skill",
  "Shift",
  "_UserSkills",
];

async function main() {
  console.log("→ Enabling RLS on app tables\n");
  for (const t of TABLES) {
    await prisma.$executeRawUnsafe(`ALTER TABLE "${t}" ENABLE ROW LEVEL SECURITY;`);
    console.log(`  ✓ ${t}`);
  }
  const users = await prisma.user.count();
  console.log(`\n✓ RLS on. Prisma (owner) still reads (users=${users}); anon REST now denied.`);
}

main()
  .then(() => prisma.$disconnect())
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
