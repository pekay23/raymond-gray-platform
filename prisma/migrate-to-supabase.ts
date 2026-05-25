/**
 * One-time data copy: Neon (source) → Supabase (target).
 * Both connect via node-postgres (`@prisma/adapter-pg`) so no Neon serverless
 * driver / WebSocket polyfill is needed in this Node script.
 *
 * Run AFTER `prisma db push` has created the schema on Supabase:
 *   bunx tsx prisma/migrate-to-supabase.ts
 *
 * Idempotent: uses createMany({ skipDuplicates: true }), so re-running is safe.
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const neonUrl = process.env.NEON_DATABASE_URL;
const supaUrl = process.env.DATABASE_URL;

if (!neonUrl || !supaUrl) {
  console.error("✗ Need NEON_DATABASE_URL (source) and DATABASE_URL=Supabase (target) in .env");
  process.exit(1);
}

// Supabase's pooler presents a cert chain Node doesn't trust by default, and
// pg now treats sslmode=require as verify-full. Connect with SSL but skip CA
// verification (still encrypted) by stripping sslmode and setting ssl directly.
function pgAdapter(url: string) {
  const u = new URL(url);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

const source = new PrismaClient({ adapter: pgAdapter(neonUrl) });
const target = new PrismaClient({ adapter: pgAdapter(supaUrl) });

// FK-safe insert order: parents (User) before children.
const MODELS = [
  "user",
  "account",
  "session",
  "verificationToken",
  "passwordResetToken",
  "inquiry",
  "vehicleBooking",
  "discoveryReport",
  "notification",
  "arrivalConfirmation",
  "themeConfig",
  "inventoryItem",
  "newsUpdate",
] as const;

/* eslint-disable @typescript-eslint/no-explicit-any */
async function main() {
  console.log("→ Copying Neon → Supabase\n");
  for (const m of MODELS) {
    const rows = await (source as any)[m].findMany();
    if (rows.length === 0) {
      console.log(`  · ${m}: source empty`);
      continue;
    }
    const res = await (target as any)[m].createMany({ data: rows, skipDuplicates: true });
    console.log(`  ✓ ${m}: ${res.count}/${rows.length} inserted`);
  }

  console.log("\n→ Verification (source → target row counts)");
  let mismatch = false;
  for (const m of MODELS) {
    const [s, t] = await Promise.all([
      (source as any)[m].count(),
      (target as any)[m].count(),
    ]);
    const ok = s === t;
    if (!ok) mismatch = true;
    console.log(`  ${ok ? "✓" : "✗"} ${m}: ${s} → ${t}`);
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
