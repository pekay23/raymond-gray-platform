/**
 * One-time: create Supabase Auth users from existing `User` rows, importing
 * the existing bcrypt password hashes so everyone keeps their current password.
 * Stores role + status in app_metadata (for RLS/JWT) and links back via
 * User.authId. Idempotent: skips users already linked.
 *
 *   bunx tsx prisma/import-auth-users.ts
 */
import { config } from "dotenv";
config(); // .env (DATABASE_URL, service key)
config({ path: ".env.local", override: false }); // .env.local (NEXT_PUBLIC_SUPABASE_URL)
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dbUrl = process.env.DATABASE_URL;

if (!url || !serviceKey || !dbUrl) {
  console.error("✗ Need NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL");
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function pgAdapter(u: string) {
  const x = new URL(u);
  x.searchParams.delete("sslmode");
  x.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: x.toString(), ssl: { rejectUnauthorized: false } });
}
const prisma = new PrismaClient({ adapter: pgAdapter(dbUrl) });

async function main() {
  const users = await prisma.user.findMany();
  console.log(`→ Importing ${users.length} users into Supabase Auth\n`);

  // Map of existing auth users (so re-runs reconcile instead of erroring).
  const existing = new Map<string, string>(); // email(lower) -> auth id
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    for (const au of data.users) if (au.email) existing.set(au.email.toLowerCase(), au.id);
    if (data.users.length < 1000) break;
  }

  for (const u of users) {
    if (!u.email) {
      console.log(`  · skip (no email): ${u.id}`);
      continue;
    }
    if (u.authId) {
      console.log(`  · already linked: ${u.email}`);
      continue;
    }

    let authId = existing.get(u.email.toLowerCase());

    if (authId) {
      // Auth user already exists — ensure role/status metadata is current.
      await admin.auth.admin.updateUserById(authId, {
        app_metadata: { role: u.role, status: u.status },
      });
      console.log(`  ↺ ${u.email}: reusing existing auth user`);
    } else {
      const attrs: {
        email: string;
        email_confirm: boolean;
        user_metadata: Record<string, unknown>;
        app_metadata: Record<string, unknown>;
        password_hash?: string;
      } = {
        email: u.email,
        email_confirm: true,
        user_metadata: { name: u.name ?? undefined },
        app_metadata: { role: u.role, status: u.status },
      };
      if (u.password) attrs.password_hash = u.password; // import existing bcrypt hash

      const { data, error } = await admin.auth.admin.createUser(attrs);
      if (error || !data?.user) {
        console.log(`  ! ${u.email}: ${error?.message ?? "no user returned"}`);
        continue;
      }
      authId = data.user.id;
      console.log(`  ✓ ${u.email} (${u.role}) → ${authId}`);
    }

    await prisma.user.update({ where: { id: u.id }, data: { authId } });
  }

  const linked = await prisma.user.count({ where: { authId: { not: null } } });
  const total = await prisma.user.count();
  console.log(`\n✓ Linked ${linked}/${total} users to Supabase Auth.`);
}

main()
  .then(() => prisma.$disconnect())
  .then(() => process.exit(0))
  .catch(async (e) => {
    console.error("\n✗ Import failed:", e);
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  });
