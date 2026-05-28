import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "@/lib/env";

const globalForPrisma = global as unknown as {
  prismaFinal2: PrismaClient | undefined;
};


// Primary DB is Supabase Postgres (Neon kept as backup). Supabase's pooler
// presents a cert chain Node doesn't trust by default, and pg now treats
// sslmode=require as verify-full — so connect over SSL without CA verification.
function buildAdapter() {
  const urlString = process.env.SUPABASE_SESSION_URL || process.env.DATABASE_URL;
  const u = new URL(urlString as string);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

export const prisma = globalForPrisma.prismaFinal2 ?? new PrismaClient({ adapter: buildAdapter() });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaFinal2 = prisma;
}
