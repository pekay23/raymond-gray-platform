import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import "@/lib/env";

const globalForPrisma = global as unknown as {
  prisma2: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL as string;

const adapter = new PrismaNeon({ connectionString });

export const prisma =
  globalForPrisma.prisma2 ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma2 = prisma;
}
