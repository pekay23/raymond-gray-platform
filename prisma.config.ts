import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * CLI-only datasource (db push / migrate / studio / seed).
 * The runtime client does NOT use this — it builds its own pg adapter in
 * src/lib/prisma.ts.
 *
 * IMPORTANT: DATABASE_URL points at the Supabase *transaction* pooler
 * (port 6543, pgbouncer) which cannot run DDL — `db push` hangs on it.
 * Migrations must use the *session* pooler (port 5432), so we prefer
 * SUPABASE_SESSION_URL here and ensure SSL is requested.
 */
function migrationUrl(): string {
  const raw = process.env.SUPABASE_SESSION_URL || process.env.DATABASE_URL || "";
  if (!raw) return raw;
  if (raw.includes("sslmode=")) return raw;
  return raw + (raw.includes("?") ? "&" : "?") + "sslmode=require";
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: migrationUrl(),
  },
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
});
