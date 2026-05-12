import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import "@/lib/env";

const globalForPrisma = global as unknown as {
  prismaFinal: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL as string;

const adapter = new PrismaNeon({ connectionString });

export const prisma =
  globalForPrisma.prismaFinal ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaFinal = prisma;
}
