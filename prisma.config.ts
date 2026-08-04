import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * CLI-only datasource (db push / migrate / studio / seed).
 */
function migrationUrl(): string {
  const raw = process.env.DATABASE_URL || "";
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
