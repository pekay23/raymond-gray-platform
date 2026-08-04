/**
 * Data migration: Supabase (source) → Neon (target).
 * Also extracts `encrypted_password` from Supabase `auth.users` and syncs it to Neon `User.password`.
 *
 * Run AFTER `prisma db push` has created the schema on Neon:
 *   bunx tsx prisma/migrate-to-neon.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const neonUrl = process.env.DATABASE_URL; // Neon is now primary
const supaUrl = process.env.SECONDARY_DATABASE_URL; // Supabase is secondary

if (!neonUrl || !supaUrl) {
  console.error("✗ Need DATABASE_URL (Neon) and SECONDARY_DATABASE_URL (Supabase) in .env");
  process.exit(1);
}

function pgAdapter(url: string) {
  const u = new URL(url);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

const source = new PrismaClient({ adapter: pgAdapter(supaUrl) });
const target = new PrismaClient({ adapter: pgAdapter(neonUrl) });

const MODELS = [
  "user",
  "account",
  "session",
  "verificationToken",
  "passwordResetToken",
  "company",
  "facility",
  "equipment",
  "skill",
  "task",
  "shift",
  "inquiry",
  "vehicleBooking",
  "discoveryReport",
  "notification",
  "pushSubscription",
  "digitalIdCard",
  "message",
  "invoice",
  "complaint",
  "preventiveMaintenance",
  "checkIn",
  "arrivalConfirmation",
  "themeConfig",
  "inventoryItem",
  "newsUpdate",
  "passkey",
  "passkeyChallenge",
  "systemSettings"
] as const;

/* eslint-disable @typescript-eslint/no-explicit-any */
async function main() {
  console.log("→ Copying Supabase → Neon\n");
  for (const m of MODELS) {
    let rows: any[] = [];
    try {
      rows = await (source as any)[m].findMany();
    } catch (e) {
      console.log(`  ⚠ ${m}: error reading source (maybe table doesn't exist?)`);
      continue;
    }
    
    if (rows.length === 0) {
      console.log(`  · ${m}: source empty`);
      continue;
    }
    const res = await (target as any)[m].createMany({ data: rows, skipDuplicates: true });
    console.log(`  ✓ ${m}: ${res.count}/${rows.length} inserted`);
  }

  console.log("\n→ Extracting passwords from Supabase auth.users...");
  const supaPool = new Pool({ connectionString: supaUrl, ssl: { rejectUnauthorized: false } });
  const neonPool = new Pool({ connectionString: neonUrl, ssl: { rejectUnauthorized: false } });

  try {
    const authUsers = await supaPool.query("SELECT email, encrypted_password FROM auth.users WHERE email IS NOT NULL");
    let updated = 0;
    for (const row of authUsers.rows) {
      if (row.email && row.encrypted_password) {
        const res = await neonPool.query('UPDATE "User" SET "password" = $1 WHERE email = $2', [row.encrypted_password, row.email]);
        updated += res.rowCount || 0;
      }
    }
    console.log(`  ✓ Passwords updated for ${updated} users`);
  } catch (e) {
    console.error("  ✗ Failed to extract/update passwords:", e);
  } finally {
    await supaPool.end();
    await neonPool.end();
  }

  console.log("\n→ Verification (source → target row counts)");
  let mismatch = false;
  for (const m of MODELS) {
    try {
      const [s, t] = await Promise.all([
        (source as any)[m].count(),
        (target as any)[m].count(),
      ]);
      const ok = s === t;
      if (!ok) mismatch = true;
      console.log(`  ${ok ? "✓" : "✗"} ${m}: ${s} → ${t}`);
    } catch (e) {
      // ignore
    }
  }
  console.log(mismatch ? "\n⚠ Some counts differ (review above)." : "\n✓ All counts match.");
}

main()
  .then(async () => {
    await source.$disconnect();
    await target.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("\n✗ Migration failed:", e);
    await source.$disconnect().catch(() => {});
    await target.$disconnect().catch(() => {});
    process.exit(1);
  });
